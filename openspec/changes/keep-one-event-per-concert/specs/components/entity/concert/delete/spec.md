## ADDED Requirements

### Requirement: An Organizer's preparation outlives the delete

When the Event has an EventDraft, Delete SHALL take it out of the catalog instead of removing it: its discovered Series link, listed venue names, times, performers, TicketJourneys and links to TicketSales SHALL go, and its id, EventDraft, TicketStocks and Scanners SHALL stay. An EventDraft without a start time SHALL take the start time the Event had, so the Event stays the same performance.

#### Scenario: Discovered event being prepared
- **WHEN** a discovered Event with an EventDraft and a TicketStock is deleted
- **THEN** no Concert has its id any more, and its Organizer still has the DRAFT Event with its TicketStock
