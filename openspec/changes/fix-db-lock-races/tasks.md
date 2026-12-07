## 1. backend: database conflicts are retried (components/infrastructure/backend/process/database-conflicts)

- [ ] 1.1 In backend `rdb/errors.go`, map 40P01 and 40001 to `codes.Unavailable` (design D1), with a comment saying the transaction was rolled back whole and the caller retries. Verify with a unit test in `errors_test.go`: a `*pgconn.PgError` with each code becomes `apperr.ErrUnavailable`, never `ErrAborted`.
- [ ] 1.2 Add a workflow test (`@spec` "Workflow step loses a deadlock") in which a step fails once with the mapped 40P01 error and then succeeds. Verify that the step runs twice and the workflow ends without being reported.
- [ ] 1.3 Add an rdb integration test (`@spec` "RPC loses a deadlock"). Two transactions lock two rows in opposite order; the one PostgreSQL picks as the victim must return `apperr.ErrUnavailable` and leave nothing it wrote.

## 2. backend: holds judged after the stock lock (components/entity/checkout/commit, components/entity/checkout/get-or-create-held)

- [ ] 2.1 Make `lockTicketStock` read `SELECT statement_timestamp()` after taking the lock and return that time with the stock, whose counts are computed at it (design D2).
- [ ] 2.2 Remove `now` from `CheckoutRepository.Commit` and `GetOrCreateHeld` (the entity interface, the rdb implementation, regenerated mocks, and the callers in `checkout_uc.go` and `order_issue_uc.go`).
  - `GetOrCreateHeld` uses the time from 2.1 for `PlanCheckoutStart`, `checkApplicationFits` and `NewCheckout`.
  - `Commit` reads the time the same way after its stock lock and passes it to `checkoutCommitQuery`.
  - Update the comment at `order_issue_uc.go:198`.
  - Verify that the usecase unit tests pass with the new mock signatures.
- [ ] 2.3 Rewrite the existing Commit and GetOrCreateHeld contract tests to arrange hold expiries relative to the database's `now()` instead of passing fixed times. Verify that every existing scenario of both specs still has a test.
- [ ] 2.4 Add the concurrency contract test for "Hold lapses while another fan starts a checkout":
  - a Held Checkout expiring 50 ms after the database's now;
  - a second fan's start that holds the stock lock until after the expiry;
  - a Commit started before the expiry that waits for the lock.
  Verify that Commit reports NotHeld, and that sold + held ≤ quantity.
- [ ] 2.5 Add the contract test for "Start judged after a commit it waited for":
  - a Commit holds the stock lock;
  - a start for the last tickets waits for it.
  Verify that the start fails with ResourceExhausted.

## 3. backend: stock lock that never blocks foreign-key inserts (components/entity/resale-listing/create)

- [ ] 3.1 Change `ticketStockLockQuery` and `lotteryEntryLockStocksOfEventQuery` to `FOR NO KEY UPDATE`, and keep `FOR UPDATE` in `event_removal.go` (design D3).
  - List every INSERT into a table that references `ticket_stocks`: `insertPendingOrder` from checkout, lottery entry and resale entry, plus the `resale_listings` insert.
  - Confirm that each one either runs under the stock lock or changes no sold or held count.
  - Write the result in the comment on `ticketStockLockQuery`.
- [ ] 3.2 Add the contract test for "Listing while resold tickets are issued": while a transaction holds the stock lock as issuance does, ResaleListing.Create for a Ticket of another Order of the same stock must finish within 1 second without the lock holder committing first. Verify it, and that the same test fails against the old `FOR UPDATE`.
- [ ] 3.3 Add the contract test for "Listing while another fan commits a checkout": run Create and Checkout.Commit for the same stock concurrently. Verify that both succeed and neither returns Unavailable.

## 4. backend: rules in AGENTS.md

- [ ] 4.1 Add the two rules of design D4 to backend AGENTS.md "Review criteria": lock strength (`FOR UPDATE` only to delete or change the key, otherwise `FOR NO KEY UPDATE`, citing `ticketStockLockQuery`) and conflict errors (40P01/40001 are Unavailable, retried by the caller, not inside a repository). Verify that no rule text contradicts the code it cites.

## 5. Production check (read-only, no worktree)

- [ ] 5.1 After the backend PR merges, confirm the prod rollout of every backend Deployment completed with the new image. Then confirm that the Cloud Logging query for `deadlock detected` or `could not serialize` over the following 7 days shows no workflow reported for an admin with SQLSTATE 40P01/40001 as its cause (read-only).
