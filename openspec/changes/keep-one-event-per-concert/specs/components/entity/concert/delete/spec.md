## ADDED Requirements

### Requirement: An Organizer's preparation outlives the delete

When the Event has an EventDraft, Delete SHALL take it out of the catalog instead of removing it: its discovered Series link, listed venue names, times, performers, TicketJourneys and links to TicketSales SHALL go, and its id, EventDraft, TicketStocks and Scanners SHALL stay. An EventDraft without a start time SHALL take the start time the Event had, so the Event stays the same performance.

#### Scenario: Discovered event being prepared
- **WHEN** a discovered Event with an EventDraft and a TicketStock is deleted
- **THEN** no Concert has its id any more, and its Organizer still has the DRAFT Event with its TicketStock

## MODIFIED Requirements

### Requirement: Delete an event with its records

When the Event has no EventDraft, Delete SHALL remove the Event and, with it (an Event with an EventDraft is handled by "An Organizer's preparation outlives the delete"):
- its performers, its Concert and its TicketJourneys;
- its TicketStocks, with the Orders that leave with their Event (see Order, "An Order leaves with its Event only when ended") and the lottery entries, Checkouts, resale entries, CardAuthorizations and Disputes of those Orders;
- the Tickets of those Orders and the Tickets' ResaleListings;
- the Reversed Settlements of those Orders;
- the Scanners of the Event, with their Admissions and RejectedScans;
- every Organizer's TicketSale the removal leaves naming no event, though it named at least one before;
- the Event's Series when it leaves with its last Event (see Series, "A first-party series leaves with its last event"), with its SeatTypes.

All of these effects SHALL happen together or not at all. A discovered Series SHALL remain, and so SHALL all its discovered TicketSales, whatever events they still name: a discovered sale left naming no event that is not series-wide is for no event, and no sale becomes series-wide. Delete SHALL record nothing about the removed Event's Venue, date or start time, so a Concert can be created at that slot again.

#### Scenario: Concert with fan journeys
- **WHEN** a Concert that fans track in TicketJourneys is deleted
- **THEN** the Event and those TicketJourneys are removed

#### Scenario: Series stays
- **WHEN** one Event of a Series with discovered TicketSales is deleted
- **THEN** the Series and all its TicketSales remain

#### Scenario: Discovered sale for only the deleted event
- **WHEN** an Event is deleted that a discovered TicketSale names as its only event, in a Series that has other Events
- **THEN** that TicketSale remains, names no event and is not series-wide, so it is not for the other Events

#### Scenario: Series-wide discovered sale
- **WHEN** an Event is deleted from a Series that has a series-wide discovered TicketSale
- **THEN** the TicketSale remains series-wide

#### Scenario: Concert with an abandoned checkout
- **WHEN** a Concert whose TicketStock has only a Void Order of an Expired Checkout whose card authorization was released is deleted
- **THEN** the Event, its TicketStock, the Order and the Checkout are removed

#### Scenario: Cancelled concert with refunded purchases
- **WHEN** a CANCELLED Event has only Refunded Orders, their Voided Tickets, one Sold ResaleListing, Reversed Settlements and a Scanner with Admissions
- **THEN** the Event and every one of those records are removed

#### Scenario: Refunded order with a settled dispute
- **WHEN** a CANCELLED Event's only Order is Refunded with the reason Dispute and its Dispute is Lost and settled
- **THEN** the Event, the Order and the Dispute are removed

#### Scenario: Last event of a first-party series
- **WHEN** the only Event of a first-party Series is deleted
- **THEN** the Series and its SeatTypes are removed with it

#### Scenario: Other events of a first-party series
- **WHEN** one of two Events of a first-party Series is deleted
- **THEN** the Series, its SeatTypes and its other Event remain

#### Scenario: Same slot created again after the delete
- **WHEN** an Event is deleted and a Concert at the same Venue, date and start time is then created (Concert.Create)
- **THEN** a new Event is created at that slot
