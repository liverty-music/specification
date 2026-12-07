## Context

See proposal.md for why. The facts below come from the backend's `main` at 0e392d8e and from production (PostgreSQL 18 on Cloud SQL `postgres-osaka`). The full audit and the best-practice research behind it are kept outside the repositories:
- `~/.cache/pg-locking-audit/backend-lock-audit.html`
- `~/.cache/pg-locking-audit/postgres-locking-best-practices.md`

### How the code handles these cases today

- **Error mapping.** `rdb/errors.go` maps SQLSTATE 40001 (serialization failure) and 40P01 (deadlock) to `codes.Aborted`, and 55P03 (lock not available) to `codes.Unavailable`.
- **Who retries.**
  - The workflow step predicate (`workflow.go` `isTransient`) retries only Unavailable and DeadlineExceeded.
  - The frontend retry interceptor (`connect-error-router.ts`) retries only Unavailable.
  - The usecases already use `apperr.ErrAborted` for something else: "the workflow runtime owns this run" (`passkey_workflow.go:106`, `concert_search_workflow.go:356`, and `workflow.go` maps `dbos.ErrConflictingWorkflowID` to Aborted).
  - The only transaction that is not READ COMMITTED is a read-only REPEATABLE READ snapshot in `catalog_artist_read.go`.
- **Which time judges a hold.**
  - `OrderUseCase.Issue` passes `uc.clock()` to `Checkout.Commit`, and `CheckoutUseCase.Start` passes its `now` to `GetOrCreateHeld`.
  - Both values are read before the repository waits for the TicketStock row lock.
  - `GetOrCreateHeld` uses that value for everything in the transaction: the stock counts (`lockTicketStock(..., now)`), the per-event fit check, ending replaced checkouts, and the new Checkout's create time and hold expiry.
- **Who locks the TicketStock row.**
  - `ticketStockLockQuery` (`SELECT 1 FROM ticket_stocks WHERE id = $1 FOR UPDATE`) is taken first by checkout start, commit and revert, by issuance, by the lottery and resale-entry draws, and by listing cancellation.
  - The lottery also locks every stock of an event `FOR UPDATE` (`lotteryEntryLockStocksOfEventQuery`).
  - Event removal locks the stocks `FOR UPDATE` before it deletes them.
  - No statement ever UPDATEs `ticket_stocks`.
  - Two tables reference `ticket_stocks(id)`: `orders` and `resale_listings`. An INSERT into either takes a `FOR KEY SHARE` lock on the stock row for the foreign-key check.

## Goals / Non-Goals

**Goals:**
- A deadlock or serialization failure is retried by whatever already retries a transient failure.
- Every judgment of "is this Checkout holding" that runs under the stock lock uses one clock, read after the lock is granted.
- No path can form a lock cycle through the TicketStock row.

**Non-Goals.** The audit's medium and low findings are a separate change. They include:
- the missing `lock_timeout`, `statement_timeout` and `idle_in_transaction_session_timeout` settings;
- `FOR UPDATE` that is stronger than needed on `users`, `orders`, events and series;
- the non-atomic identity verification renewal;
- the missing foreign-key indexes;
- the observability gaps (deadlock alert, `log_lock_failures`, pool wait metric).

## Decisions

### D1. Map 40P01 and 40001 to Unavailable at the database boundary

`pgErrorCodes` maps both codes to `codes.Unavailable`, like 55P03, and the comment explains why. PostgreSQL has already rolled back the whole transaction, so running the same call again from the start is safe. That is exactly what Unavailable means to every caller here, as with a connection failure.

**Alternatives considered:**
- **Retry inside the repository**, with a `withTxRetry` wrapper that reruns the transaction function on 40P01/40001. That is the textbook pattern, but every repository method that begins a transaction would need wrapping. Callers already retry Unavailable with backoff: steps through DBOS, the fan app 3 times. A second retry loop below them multiplies the attempts.
- **Make the workflow predicate also retry Aborted.** Rejected: Aborted also means "another execution owns this workflow". Retrying that would spin a step against DBOS's own conflict handling.

**Effect on other callers.** An RPC that loses a deadlock now returns Unavailable, and the frontend interceptor retries it up to 3 times (200, 400 and 800 ms). This already happens today for a 55P03 lock timeout and for connection errors, so the RPCs' retry safety is unchanged.

### D2. Judge holds by the database clock read after the stock lock

`lockTicketStock` takes the lock, then reads the time with a separate statement, `SELECT statement_timestamp()`. That statement starts only after the lock is granted. The function returns the time together with the stock, whose counts are computed at that time.

**`GetOrCreateHeld`** uses the returned time everywhere it now uses `now`:
- `PlanCheckoutStart`;
- `checkApplicationFits`;
- `NewCheckout`, so the create time and the hold expiry come from the same clock.

**`Commit`** gets the time the same way after the stock lock and passes it to `checkoutCommitQuery`. The `now` parameter is removed from both methods on `entity.CheckoutRepository` and from their callers.

Why this closes the race: the stock lock orders every start and commit of one stock. Each one reads its time after the previous holder committed, so the times grow in lock order. A start that counted a hold as lapsed therefore always comes before any commit that could still see it as holding, and that commit reads a later time and reports NotHeld. The spec scenarios "Hold lapses while another fan starts a checkout" and "Start judged after a commit it waited for" state this.

**Alternatives considered:**
- **The statement's own `statement_timestamp()`.** Rejected: it is the time the statement started, before the lock wait.
- **`clock_timestamp()` in the locking SELECT's target list.** It might be evaluated before the rows are locked, depending on the plan.
- **Read the app clock after the lock, by passing a `func() time.Time` into the repository.** Its advantage is that integration tests keep injecting fixed times. But a start on one pod and a commit on another would be judged by two clocks. NTP keeps them within milliseconds, but not at zero, so the oversell window would shrink without closing.

**Clock skew elsewhere.** The Expire workflow waits until the hold expiry by the app clock, and `CheckoutUseCase.Get` and Release judge by the app clock too. A skew of milliseconds against the database's clock only shifts when they act. It cannot oversell, because only Start and Commit change the counts under the lock, and both use the database's clock.

### D3. Take the stock row lock as FOR NO KEY UPDATE

`ticketStockLockQuery` and `lotteryEntryLockStocksOfEventQuery` become `... FOR NO KEY UPDATE`. Callers take the lock only to serialize changes to a stock's counts and never change the stock's key. `FOR NO KEY UPDATE` still conflicts with itself, so every path that takes it stays serialized exactly as now. It no longer conflicts with the `FOR KEY SHARE` lock that a foreign-key check takes, so an `orders` or `resale_listings` INSERT never waits for it.

This removes the cycle the audit found. ResaleListing.Create:
1. locks the seller's Order `FOR SHARE`;
2. locks the Ticket `FOR UPDATE`;
3. INSERTs the listing, whose foreign-key check reaches the stock last.

Issuance, listing cancellation and the draws lock the stock first and the Orders after it. With `FOR NO KEY UPDATE` on the stock, step 3 never waits, so Create holds no lock that waits on a stock holder.

Event removal keeps `FOR UPDATE`: it deletes the stock rows, and its comment relies on blocking foreign-key inserts.

**Checking that no count depends on the old blocking.** Every INSERT into `orders` or `resale_listings` must either take the stock lock itself or not change a sold or held count:
- The only `orders` INSERT, `checkout_repo.go` `INSERT INTO orders`, is shared by the checkout, lottery-entry and resale-entry creation paths.
  - Checkout start inserts under the stock lock.
  - A lottery or resale entry inserts a Pending Order that counts in neither the sold count nor the held count until a draw, which takes the stock lock, marks it Won.
- A `resale_listings` INSERT does not change the stock's sold or held count.

Task 3.1 confirms this against the code and records the result in the comment on `ticketStockLockQuery`.

**Alternative considered:** reorder ResaleListing.Create to lock the stock first. That keeps `FOR UPDATE`, but every foreign-key insert still queues behind a stock holder, so a checkout rush would also hold up listings and entries. It also leaves the trap open for the next path that inserts under an Order lock.

### D4. AGENTS.md states the rules

The backend's AGENTS.md "Review criteria" gets two rules:
- Lock a row `FOR UPDATE` only to delete it or change its key. Otherwise use `FOR NO KEY UPDATE`, because `FOR UPDATE` also blocks inserts that reference the row.
- A database conflict (40P01, 40001) is Unavailable, and it is retried by the caller, never by a loop inside a repository.

The example the existing check-then-act rule cites (`checkoutUserLockQuery`) still uses `FOR UPDATE` until the follow-up change. The new rule names the stock lock as its example instead, so the document does not contradict the code.

## Risks / Trade-offs

- **[Risk] Integration tests can no longer pass a fixed time to Commit and GetOrCreateHeld.** → Tests set the hold expiry relative to the database's `now()` when they arrange a Checkout, for example `now() - interval '1 second'` for "Hold lapsed". The 18:15 scenarios become relative offsets with the same branches.
- **[Risk] Frontend retries of a deadlocked RPC add load during a rush.** → At most 3 retries with backoff, the same as for 55P03 today. A deadlock is rare once D3 removes the known cycle.
- **[Risk] A path not found by the audit relies on `FOR UPDATE` blocking foreign-key inserts.** → Task 3.1 lists every INSERT that references `ticket_stocks` and checks each one. A new test runs ResaleListing.Create concurrently with an issuance that holds the stock lock, and fails if Create waits.

## Migration Plan

This is a backend-only release with no schema change, no migration and no proto change. Merging to backend `main` deploys it to prod. To roll back, revert the PR: the old code reads the same rows the same way.
