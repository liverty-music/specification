# components/usecase/resale-listing/create Specification

## Purpose
ResaleListingUseCase.Create lets a fan who cannot attend offer one of their tickets for official resale (公式リセール) at face value, once the ticket's TicketStock has sold out and until the event's resale deadline.

```mermaid
sequenceDiagram
autonumber
participant UC as ResaleListingUseCase.Create
participant Ticket
participant Order
participant TicketStock
participant Event
participant ResaleListing
UC->>Ticket: ListByUser
break the Ticket is not the fan's
  Note over UC: fail with PermissionDenied
end
break Ticket is Voided or has an admit time
  Note over UC: fail with FailedPrecondition
end
UC->>Order: Get
UC->>TicketStock: Get
UC->>Event: IsEventPublished
break event is not published
  Note over UC: fail with FailedPrecondition
end
UC->>Event: Get
break the stock's resale is not open
  Note over UC: fail with FailedPrecondition
end
UC->>ResaleListing: Create "at the SeatType's price"
```

## Requirements

### Requirement: List one of the fan's own tickets while its stock's resale is open

Create SHALL take the calling fan, a Ticket and the current time:
- It SHALL read the fan's Tickets with Ticket.ListByUser and fail with PermissionDenied, without revealing whether the Ticket exists, when the Ticket is not among them.
- It SHALL fail with FailedPrecondition when the Ticket is Voided or has an admit time, so it is not listable (Ticket, "Listable for resale").
- It SHALL read the Ticket's Order with Order.Get and the Order's TicketStock with TicketStock.Get. A Ticket bought first come and a Ticket won in a lottery are listed alike.
- It SHALL fail with FailedPrecondition when Event.IsEventPublished reports false for the Ticket's event, as for a 中止 (cancelled) concert.
- It SHALL read the event with Event.Get and fail with FailedPrecondition when the TicketStock's resale is not open at the current time with the event's resale deadline.
- It SHALL then call ResaleListing.Create with the Ticket, its Order, the fan, the TicketStock, its SeatType's price and the current time, return the listing, and return a failure of ResaleListing.Create unchanged.

#### Scenario: Fan lists a ticket after the stock sold out
- **WHEN** a fan holding 2 Issued S席 Tickets of a sold-out stock priced 5000 yen lists one of them the week before the event
- **THEN** a Listed listing for that Ticket with the price 5000 yen is returned

#### Scenario: Stock not sold out
- **WHEN** the fan lists a Ticket of a TicketStock that is not sold out
- **THEN** Create fails with FailedPrecondition and nothing is listed

#### Scenario: Admission has opened
- **WHEN** the fan lists a Ticket after the event's admission window opened
- **THEN** Create fails with FailedPrecondition and nothing is listed

#### Scenario: Ticket already used
- **WHEN** the fan lists a Ticket that was admitted
- **THEN** Create fails with FailedPrecondition

#### Scenario: Lottery ticket
- **WHEN** the fan lists a Ticket whose Order won a lottery entry, of a sold-out stock, before the resale deadline
- **THEN** a Listed listing for that Ticket is returned

#### Scenario: Concert cancelled
- **WHEN** the fan lists a Ticket of a cancelled concert
- **THEN** Create fails with FailedPrecondition

#### Scenario: Someone else's ticket
- **WHEN** the fan lists a Ticket of another User
- **THEN** Create fails with PermissionDenied and nothing is listed

#### Scenario: Listed twice
- **WHEN** the fan lists a Ticket that already has a Listed listing
- **THEN** Create fails with AlreadyExists

#### Scenario: Resale has closed
- **WHEN** the fan lists a Ticket at 15:00 for an event that starts at 19:00
- **THEN** Create fails with FailedPrecondition and nothing is listed

### Requirement: No listing while the payment is disputed

Create SHALL return the FailedPrecondition that ResaleListing.Create returns while the Ticket's Order is disputed (an open or unsettled Dispute), listing nothing: a resale would refund the fan from the same payment the dispute is claiming back.

#### Scenario: Ticket of a disputed order
- **WHEN** a fan lists an Issued Ticket of a sold-out stock whose Order has an Open Dispute
- **THEN** Create fails with FailedPrecondition and nothing is listed

#### Scenario: Dispute won
- **WHEN** the fan lists the Ticket after the Order's only Dispute became Won
- **THEN** the Ticket is listed
