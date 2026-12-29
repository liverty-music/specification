## Context

See proposal.md. The order screen reads OrderService.Get and TicketService.List. A Ticket carries `event_id`; no response of either carries the Event's title, date or venue. The fan-facing read that does is ConcertService.Get (ConcertUseCase.Get), which the tickets screen already uses to name each Event. The `TODO(tickets)` comment that says no such RPC exists is stale.

ConcertUseCase.Get returns a Concert only when its Event has a concert page: a PUBLIC first-party Series and a PUBLISHED or CANCELLED Event.

## Goals / Non-Goals

**Goals:** a fan recognizes the concert an Order is for, and the screen never shows an internal id.

**Non-Goals:**
- A Pending or Void Order has no Ticket, so the screen names no Event for it. The app links to the order screen only from a ticket and from the order_refunded notification, both of which are of Orders with Tickets.
- Events of an UNLISTED Series (see Risks).
- A link from the Event to its concert page.

## Decisions

### Read the Event with ConcertService.Get; change no API

The frontend reads `ConcertService.Get(event_id)` with the `event_id` of the Order's first Ticket. An Order is of one TicketStock, so all its Tickets have the same Event.

| shown | read from |
|---|---|
| Artists | `GetResponse.artists` named by `concert` |
| Series title | `GetResponse.series.title` of `concert.event` |
| Event date | `concert.event.local_date` |
| start time, time zone | `concert.event.start_time`, `concert.event.venue.time_zone` |
| venue | `concert.event.listed_venue_name`, else `concert.event.venue.name` |

The concert page's existing mapping and formatting (`eventFromConcert`, `performerNames`, `eventTimesText`) are reused, so the order screen words an Event as the other screens do.

Alternative: return the Event in OrderService.Get or TicketService.List. Rejected: it adds a second fan-facing way to read an Event to two responses, and the only Event it would serve that ConcertService.Get does not is one of an UNLISTED Series, whose tickets a fan cannot buy in the app today.

### The Event is read after the order, in its own state

The order and tickets are read as today and rendered; the Event is then read with its own state (loading, loaded, unavailable). A failed Event read never turns the screen into its error state, because the payment is what the fan cannot see anywhere else. Every failure, NotFound included, is one state with a retry.

The Event is placed above the payment card (below the refunded banner).

### Preview: no

A small change to one screen that CI covers with component tests; it releases directly.

### Approval before archive: yes

It changes the UI. Prod holds no Ticket (checked 2026-12-29: `app.tickets` has no row), so the screen with a ticket cannot be opened in prod. The owner approves from screenshots of a local production build with mocked RPCs, and the production check is that fan-web serves the released version.

## Risks / Trade-offs

- [A Ticket of an UNLISTED Series' Event shows "could not be loaded" on the order and tickets screens] → Cannot happen through the app today: no fan screen opens an UNLISTED Series (its share token is read by no RPC), so no such ticket can be bought. Prod holds no UNLISTED Series. Making UNLISTED Series reachable must also give a ticket holder the read of its Event; it is recorded as a follow-up.
