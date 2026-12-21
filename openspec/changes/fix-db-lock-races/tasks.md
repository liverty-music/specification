## 1. backend: database conflicts are retried (components/infrastructure/backend/process/database-conflicts)

- [x] 1.1 In backend `rdb/errors.go`, map 40P01 and 40001 to `codes.Unavailable` (design D1), with a comment saying the transaction was rolled back whole and the caller retries. Verify with a unit test in `errors_test.go`: a `*pgconn.PgError` with each code becomes `apperr.ErrUnavailable`, never `ErrAborted`.
- [x] 1.2 Add a workflow test (`@spec` "Workflow step loses a deadlock") in which a step fails once with the mapped 40P01 error and then succeeds. Verify that the step runs twice and the workflow ends without being reported.
- [x] 1.3 Add an rdb integration test (`@spec` "RPC loses a deadlock"). Two transactions lock two rows in opposite order; the one PostgreSQL picks as the victim must return `apperr.ErrUnavailable` and leave nothing it wrote.

## 2. backend: holds judged after the stock lock (components/entity/checkout/commit, components/entity/checkout/get-or-create-held)

- [x] 2.1 Make `lockTicketStock` run `SELECT statement_timestamp()` after taking the lock and return that time with the stock, whose counts are computed at it. Change `checkoutCommitQuery` to judge and record with `statement_timestamp()` instead of a parameter (design D2).
- [x] 2.2 Remove `now` from `CheckoutRepository.Commit` and `GetOrCreateHeld` (the entity interface, the rdb implementation, regenerated mocks, and the callers in `checkout_uc.go` and `order_issue_uc.go`).
  - `GetOrCreateHeld` uses the time from 2.1 for `PlanCheckoutStart`, `checkApplicationFits` and `NewCheckout`.
  - `Commit` passes no time to `checkoutCommitQuery`.
  - Update the comment at `order_issue_uc.go:198`.
  - Verify that the usecase unit tests pass with the new mock signatures.
  - `LotteryEntry.PersistDrawOutcome` also counts the stock's held tickets through `lockTicketStock`, so it loses its `now` too (design D2, "The lottery draw").
- [x] 2.3 Rewrite the existing Commit and GetOrCreateHeld contract tests to arrange hold expiries relative to the database's `now()` instead of passing fixed times. Verify that every existing scenario of both specs still has a test.
- [x] 2.4 Add the concurrency contract test for "Hold lapses while another fan starts a checkout":
  - a Held Checkout expiring 50 ms after the database's now;
  - a second fan's start that holds the stock lock until after the expiry;
  - a Commit started before the expiry that waits for the lock.
  Verify that Commit reports NotHeld, and that sold + held ≤ quantity.
- [x] 2.5 Add the contract test for "Start judged after a commit it waited for":
  - a Commit holds the stock lock;
  - a start for the last tickets waits for it.
  Verify that the start fails with ResourceExhausted.

## 3. backend: resale listing locks the stock first (components/entity/resale-listing/create)

- [x] 3.1 In `ResaleListing.Create`, take `ticketStockLockQuery` for the Ticket's stock right after `lockUserForCreate` and before the Order's `FOR SHARE` (design D3), and update the lock-order comment.
  - List every INSERT into `orders` and `resale_listings` and the locks each one holds when it runs.
  - Confirm that none holds an Order, Ticket or listing lock without already holding the stock lock.
  - Record the result in the comment on `ticketStockLockQuery`.
- [x] 3.2 Add the contract test for "Listing while resold tickets are issued". An issuance of the same stock sells one Ticket of an Order and locks that Order after the stock. It runs concurrently with ResaleListing.Create for another Ticket of the same Order. Run it 50 times and verify that every run stores the listing and completes the issuance with no 40P01. Also verify that the same test hits 40P01 against the old lock order.
- [x] 3.3 Add the contract test for "Listing while another fan commits a checkout": run Create and Checkout.Commit for the same stock concurrently, and verify that both succeed.

## 4. backend: rules in AGENTS.md

- [x] 4.1 Add the two rules of design D4 to backend AGENTS.md "Review criteria", citing ResaleListing.Create:
  - lock the parent explicitly, in the documented order, before inserting a row that references it;
  - 40P01 and 40001 are Unavailable and are retried by the caller.

  Verify that no rule text contradicts the code it cites.

## 5. Production check (read-only, no worktree)

- [x] 5.1 After the backend PR merges, confirm the prod rollout of every backend Deployment completed with the new image. Then confirm that the Cloud Logging query for `deadlock detected` or `could not serialize` over the following 7 days shows no workflow reported for an admin with SQLSTATE 40P01/40001 as its cause (read-only).
  - 2026-12-07: backend#1035 merged (9a1fd8b7), release v1.177.5, cloud-provisioning aae69dd7 pinned prod to it; every backend Deployment rolled out (`kubectl rollout status`) and every CronJob uses v1.177.5. Baseline: no `deadlock detected`, `could not serialize`, `SQLSTATE 40P01` or `SQLSTATE 40001` log line in prod from 2026-11-30 to 2026-12-07. Re-run that query on or after 2026-12-14 and check this task off when it still finds no workflow reported for an admin with one of them as its cause.
  - 2026-12-21: the query over 2026-12-07T11:00Z to 2026-12-21 (Kubernetes containers and Cloud SQL) found no such line. The only workflows reported for an admin were four `record-passkey-change` runs cancelled when `workflow-worker` stopped on 2026-12-10, fixed by backend#1076; none had a database conflict as its cause.
