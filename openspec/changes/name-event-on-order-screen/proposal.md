## Why

The fan app's order screen prints each ticket's Event id under "Event". A fan cannot tell from a UUID which concert they paid for, and the screen is what the order_refunded notification opens.

## What Changes

- The order screen names the Event of the Order's tickets: the performing Artists, the Series title, the Event date, the start time and the venue. It is shown once for the Order, because an Order is of one TicketStock and so of one Event.
- The per-ticket Event id row is removed. The screen shows no internal id.
- While the Event is being read the screen shows a placeholder where the Event goes; when it cannot be read it says so and offers to read it again. The payment and the tickets do not wait for it.
- No analytics event: no new screen and no new fan action; the retry button only repeats a read.

## Capabilities

### New Capabilities
- `components/infrastructure/fan/web/route/order`: the order screen's address and how it names the Event of the Order's tickets. The screen has no spec yet; only these behaviors are specified here.

### Modified Capabilities

None. ConcertUseCase.Get already returns the Concert of an Event that has a concert page.

## Impact

- frontend (fan web): `order` route (view model, template, styles), ja/en translations, the route's entry in the route table's spec map.
- No proto, backend, database or infrastructure change.
