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
- Lock strength stays as it is, because entry creation relies on `FOR UPDATE` blocking foreign-key inserts (D3).

**Non-Goals.** The audit's medium and low findings are a separate change. They include:
- the missing `lock_timeout`, `statement_timeout` and `idle_in_transaction_session_timeout` settings;
- `FOR UPDATE` that is stronger than needed on `users`, `orders`, events and series. That change must first check, as D3 did, which paths rely on the stronger lock blocking foreign-key inserts;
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

### D2. Judge holds by the database clock, in a statement that starts after the stock lock

PostgreSQL's `statement_timestamp()` "returns the start time of the current statement" ([docs, 9.9.5](https://www.postgresql.org/docs/current/functions-datetime.html)). Both methods take the stock lock in one statement and judge in a later one, so a `statement_timestamp()` in the later statement is a time read after the lock was granted.

**`Commit`** needs no Go value for the time. `checkoutCommitQuery` becomes:

```sql
UPDATE checkouts SET status = 2, commit_time = statement_timestamp()
WHERE id = $1 AND status = 1 AND hold_expire_time > statement_timestamp()
```

The check and the recorded commit time are then one value, inside the same conditional UPDATE that already does the compare-and-set.

**`GetOrCreateHeld`** does need the time as a Go value, because it judges in entity code:
- `PlanCheckoutStart`;
- `checkApplicationFits`;
- `NewCheckout`, so the create time and the hold expiry come from the same clock.

So `lockTicketStock` takes the lock and then runs `SELECT statement_timestamp()`. It returns that time with the stock, and the stock's counts are computed at that time. GetOrCreateHeld uses the returned time everywhere it now uses `now`.

The `now` parameter is removed from both methods on `entity.CheckoutRepository` and from their callers.

Why this closes the race: the stock lock orders every start and commit of one stock. Each one reads its time after the previous holder committed, so the times grow in lock order. A start that counted a hold as lapsed therefore always comes before any commit that could still see it as holding, and that commit reads a later time and reports NotHeld. The spec scenarios "Hold lapses while another fan starts a checkout" and "Start judged after a commit it waited for" state this.

**The lottery draw.** `LotteryEntry.PersistDrawOutcome` also takes the stock lock through `lockTicketStock` and counts the stock's held tickets there, with a `now` its workflow read before the lock. Since `lockTicketStock` now returns the database's time with the counts, the draw counts held tickets at that time too, and its `now` parameter is removed. This follows the goal (every judgment of a hold under the stock lock uses one clock read after the lock) and the draw's spec, which admits entries against "the stock's remaining count at the time it records". It was found during implementation; tasks.md 2.2 records it.

**Alternatives considered:**
- **`statement_timestamp()` in the locking statement itself.** Rejected: it is the time that statement started, before the lock wait.
- **`clock_timestamp()` in the locking SELECT's target list.** It might be evaluated before the rows are locked, depending on the plan.
- **Write the decision instead: a start makes every lapsed Held Checkout of the stock Expired before it counts.** Commit would then lose the `status = 1` compare-and-set, whatever the clocks say. This is the textbook remedy for write skew (materializing the conflict), but every start would rewrite other fans' Checkouts and announce their expiry, which also starts more card authorization releases. One clock read after the lock closes the race with less change.
- **Optimistic locking on a row version (`xmin` or a version column).** It cannot detect this race. The start only reads the other fan's Checkout and writes neither that row nor the stock row, so no version changes.
- **Read the app clock after the lock, by passing a `func() time.Time` into the repository.** Its advantage is that integration tests keep injecting fixed times. But a start on one pod and a commit on another would be judged by two clocks. NTP keeps them within milliseconds, but not at zero, so the oversell window would shrink without closing.

**Clock skew elsewhere.** The Expire workflow waits until the hold expiry by the app clock, and `CheckoutUseCase.Get` and Release judge by the app clock too. A skew of milliseconds against the database's clock only shifts when they act. It cannot oversell, because only Start and Commit change the counts under the lock, and both use the database's clock.

### D3. ResaleListing.Create locks the stock first

ResaleListing.Create locks in this order:
1. the user (`lockUserForCreate`), as today;
2. **new:** the Ticket's TicketStock, with `ticketStockLockQuery`;
3. the seller's Order `FOR SHARE`, the dispute check and the Ticket `FOR UPDATE`, as today;
4. the INSERT, whose foreign-key check on the stock row now finds the lock already held by this transaction.

This is the documented order, user then stock then Order, that checkout start and every other purchase path follow. Issuance, listing cancellation and the draws take the stock first and the Orders after it, so Create now waits for them, or they wait for Create, instead of each holding what the other wants. The stock id comes from the Ticket's Order, which Create already reads before it locks anything.

The stock lock stays `FOR UPDATE` everywhere.

**Alternative considered: take the stock lock as `FOR NO KEY UPDATE`.** This was the first plan. It would let a foreign-key check pass a stock holder, so Create would never wait at all. The commit review of the plan found that other paths rely on the stronger lock:
- Lottery entry creation (`lottery_entry_repo.go:167-201`) and resale entry creation insert their Pending Order without the stock lock.
- Today the `FOR UPDATE` of `EndEnteredByEvent`, the lottery draw and the resale draws waits for such an in-flight insert through its foreign-key `FOR KEY SHARE` lock. Their next statement then sees the new entry.
- With `FOR NO KEY UPDATE`, an entry created while a concert is being cancelled would stay Entered with a Pending Order. This breaks `entity/lottery-entry/end-entered-by-event`.

Making those creations lock the stock explicitly would turn every entry into a write on the hottest row during a sale, so the lock strength stays as it is.

**Cost.** A listing waits while a checkout, draw or issuance of the same stock holds the lock. Those transactions are short, and during a rush a listing is rare (resale opens only once the stock sells out).

### D4. AGENTS.md states the rules

The backend's AGENTS.md "Review criteria" gets two rules:
- A transaction that inserts a row referencing a parent that other paths lock (a TicketStock, a User) takes that parent's lock explicitly, in the documented order, before it locks anything after the parent in that order. A foreign-key check also locks the parent, but at INSERT time, which may be out of order. The rule cites ResaleListing.Create.
- A database conflict (40P01, 40001) is Unavailable, and it is retried by the caller, never by a loop inside a repository.

## Risks / Trade-offs

- **[Risk] Integration tests can no longer pass a fixed time to Commit and GetOrCreateHeld.** → Tests set the hold expiry relative to the database's `now()` when they arrange a Checkout, for example `now() - interval '1 second'` for "Hold lapsed". The 18:15 scenarios become relative offsets with the same branches.
- **[Risk] Frontend retries of a deadlocked RPC add load during a rush.** → At most 3 retries with backoff, the same as for 55P03 today. A deadlock is rare once D3 removes the known cycle.
- **[Risk] Another path inserts under an Order lock and reaches the stock out of order.** → Task 3.1 lists every INSERT into `orders` and `resale_listings` and checks which locks each one holds when it runs. The D4 rule makes reviewers flag a new one.

## Migration Plan

This is a backend-only release with no schema change, no migration and no proto change. Merging to backend `main` deploys it to prod. To roll back, revert the PR: the old code reads the same rows the same way.
