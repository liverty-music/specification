## MODIFIED Requirements

### Requirement: The event's sales and its ticket stocks

ListByEvent SHALL take an event and the current time and read its sales with TicketSale.ListByEvent and its TicketStocks with TicketStock.ListByEvent. It SHALL return only Organizers' sales, ordered by start time: a discovered sale offers no ticket on Liverty Music and SHALL NOT be returned, even when it names the event, and once for the event, shared by every sale, each TicketStock with its SeatType's name and price, its state, whether it is LowStock, and whether its resale is open at that time, with the resale deadline read from the event with Event.Get, and the event's per-account limit. It SHALL return no sale and no TicketStock when the event has no sale, and also when Event.IsEventPublished reports false for the event, as for a 中止 (cancelled) concert.

#### Scenario: Discovered sale naming the event
- **WHEN** a discovered sale names the event and no Organizer's sale does
- **THEN** no sale and no TicketStock are returned

#### Scenario: Discovered sale beside an Organizer's sale
- **WHEN** the event is named by an Organizer's presale and by a discovered sale
- **THEN** only the presale is returned
