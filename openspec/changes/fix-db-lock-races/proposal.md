## Why

An audit of the backend's PostgreSQL locking against current best practice found three defects. They have not shown up in production only because there is almost no concurrent traffic yet: prod logged no deadlocks in the last 30 days. Each one can do real damage once it fires:

- **A deadlock or serialization failure is never retried.** If issuing tickets after the card was charged loses a deadlock, the workflow stops for an admin, and the fan has paid but has no tickets.
- **Checkout commit can oversell.** Commit reads the clock before it waits for the TicketStock lock. A hold that lapses during that wait is still committed, while a fan who started a checkout in the meantime already got those tickets.
- **Resale listing can deadlock with every purchase path.** Create locks the stock last, through a foreign-key check, while every purchase path locks the stock first.

## What Changes

- A transaction that PostgreSQL rolls back because of a deadlock (SQLSTATE 40P01) or a serialization failure (40001) fails with Unavailable instead of Aborted. Every caller already retries Unavailable: workflow steps, the frontend retry interceptor and the Expire and Release workflows. Aborted stays reserved for the workflow runtime's own conflicts, such as a duplicate workflow id.
- Checkout.Commit and Checkout.GetOrCreateHeld no longer take a time from the caller. Each one judges "holding" at the database's clock, read once it holds the TicketStock lock. GetOrCreateHeld also sets the new Checkout's create time and hold expiry from that clock, so every judgment of a hold uses a single clock and follows the order in which the stock lock was granted. **BREAKING** (internal only): the `now` parameter is removed from both repository methods.
- The TicketStock row lock that purchase paths take (`ticketStockLockQuery` and the lottery's lock on every stock of an event) becomes `FOR NO KEY UPDATE`. Inserting a row that references the stock (an Order or a ResaleListing) then no longer waits for it, so ResaleListing.Create cannot form a lock cycle with issuance, the lottery or listing cancellation. Event removal keeps `FOR UPDATE`, because it deletes the stocks.
- The backend's AGENTS.md locking rules state the lock-strength rule (lock a row `FOR UPDATE` only to delete it or change its key) and the retry rule for database conflicts.

## Capabilities

### New Capabilities
- `components/infrastructure/backend/process/database-conflicts`: a transaction rolled back by a deadlock or serialization failure fails with Unavailable, so every backend process retries it the same way as a lock-wait timeout.

### Modified Capabilities
- `components/entity/checkout/commit`: Commit takes no time. It judges the hold at the database time read after it holds the TicketStock, and records that time as the commit time.
- `components/entity/checkout/get-or-create-held`: GetOrCreateHeld takes no time. It counts remaining tickets and sets the hold expiry from the database time read after it holds the TicketStock.
- `components/entity/resale-listing/create`: Create never waits for a purchase, draw or issuance that holds the same TicketStock, so it never deadlocks with one.

The usecases that call these behaviors keep their requirements:
- `usecase/order/issue` already requires Commit "at the time it commits, never an earlier time", and this change makes the implementation meet that.
- `usecase/checkout/start` passes no time in its spec.
- `entity/ticket-stock` ("Sold, held and remaining tickets at a time") is unchanged, because only the source of the time changes.

## Impact

- **backend:**
  - `internal/infrastructure/database/rdb/errors.go`: the SQLSTATE map.
  - `checkout_repo.go` and `ticket_stock_repo.go`: the stock lock query, `lockTicketStock` and the commit query.
  - `lottery_entry_repo.go`: the stock lock of an event.
  - `internal/entity/checkout.go`: the repository interface, plus its mocks and callers in `checkout_uc.go` and `order_issue_uc.go`.
  - Integration tests that pass fixed times to Commit or GetOrCreateHeld.
  - AGENTS.md.
- **frontend:** no code change. Its retry interceptor already retries Unavailable up to 3 times, which now also covers deadlocks.
- **Production:** the backend merge deploys to prod. There is no migration and no proto change.
