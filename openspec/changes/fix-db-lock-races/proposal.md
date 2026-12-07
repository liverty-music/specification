## Why

An audit of the backend's PostgreSQL locking against current best practice found three defects. They have not shown up in production only because there is almost no concurrent traffic yet: prod logged no deadlocks in the last 30 days. Each one can do real damage once it fires:

- **A deadlock or serialization failure is never retried.** If issuing tickets after the card was charged loses a deadlock, the workflow stops for an admin, and the fan has paid but has no tickets.
- **Checkout commit can oversell.** Commit reads the clock before it waits for the TicketStock lock. A hold that lapses during that wait is still committed, while a fan who started a checkout in the meantime already got those tickets.
- **Resale listing can deadlock with every purchase path.** Create locks the stock last, through a foreign-key check, while every purchase path locks the stock first.

## What Changes

- A transaction that PostgreSQL rolls back because of a deadlock (SQLSTATE 40P01) or a serialization failure (40001) fails with Unavailable instead of Aborted. Workflow steps already retry Unavailable (durable-workflows), so issuance recovers by itself; any other caller handles it as it handles any other Unavailable failure. Aborted stays reserved for the workflow runtime's own conflicts, such as a duplicate workflow id.
- Checkout.Commit and Checkout.GetOrCreateHeld no longer take a time from the caller. Each one judges "holding" at the database's clock, read once it holds the TicketStock lock. GetOrCreateHeld also sets the new Checkout's create time and hold expiry from that clock, so every judgment of a hold uses a single clock and follows the order in which the stock lock was granted. **BREAKING** (internal only): the `now` parameter is removed from both repository methods.
- ResaleListing.Create locks the Ticket's TicketStock explicitly, right after the user and before the Order, which is the order every purchase path follows. It then waits for a concurrent issuance, draw or listing cancellation of the same stock instead of forming a lock cycle with it. The stock lock itself stays `FOR UPDATE`, because lottery and resale entry creation rely on it blocking their Order inserts.
- The backend's AGENTS.md locking rules add two rules. A path that inserts a row referencing a locked parent takes the parent's lock explicitly, in the documented order. A database conflict is retried by the caller.

## Capabilities

### New Capabilities
- `components/infrastructure/backend/process/database-conflicts`: a transaction rolled back by a deadlock or serialization failure fails with Unavailable, which a workflow step retries.

### Modified Capabilities
- `components/entity/checkout/commit`: Commit takes no time. It judges the hold at the database time read after it holds the TicketStock, and records that time as the commit time.
- `components/entity/checkout/get-or-create-held`: GetOrCreateHeld takes no time. It counts remaining tickets and sets the hold expiry from the database time read after it holds the TicketStock.
- `components/entity/resale-listing/create`: Create never fails, deadlocked, against a purchase, draw, issuance or listing cancellation of the same TicketStock running at the same time.

The usecases that call these behaviors keep their requirements:
- `usecase/order/issue` already requires Commit "at the time it commits, never an earlier time", and this change makes the implementation meet that.
- `usecase/checkout/start` passes no time in its spec.
- `entity/ticket-stock` ("Sold, held and remaining tickets at a time") is unchanged, because only the source of the time changes.

## Impact

- **backend:**
  - `internal/infrastructure/database/rdb/errors.go`: the SQLSTATE map.
  - `checkout_repo.go` and `ticket_stock_repo.go`: `lockTicketStock` and the commit query.
  - `resale_listing_repo.go`: Create's lock order.
  - `internal/entity/checkout.go`: the repository interface, plus its mocks and callers in `checkout_uc.go` and `order_issue_uc.go`.
  - Integration tests that pass fixed times to Commit or GetOrCreateHeld.
  - AGENTS.md.
- **frontend:** no code change. Its retry interceptor (`connect-error-router.ts`) already retries Unavailable up to 3 times, which now also covers deadlocks.
- **Production:** the backend merge deploys to prod. There is no migration and no proto change.
