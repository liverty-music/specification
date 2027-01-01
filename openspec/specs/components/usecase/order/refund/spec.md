# OrderUseCase.Refund

## Purpose

OrderUseCase.Refund refunds one Paid Order of a 中止 (cancelled) Event, voiding its tickets, reversing its unpaid Settlement and marking the Order Refunded. A disputed Order is not refunded here: the dispute's outcome decides its money.

```mermaid
sequenceDiagram
autonumber
participant UC as OrderUseCase.Refund
participant Order
participant Dispute
participant Event
participant ResaleListing
participant Ticket
participant Settlement
Note over UC: InvalidArgument unless the reason is Cancellation
UC->>Order: Get
break already Refunded
  Note over UC: return it unchanged
end
break not refundable
  Note over UC: FailedPrecondition
end
Note over UC: the refund runs to its end from here, Refund fails with Unavailable after waiting 8 seconds
UC->>Dispute: ListByOrder
break the Order is disputed
  Note over UC: FailedPrecondition, no money moved
end
UC->>Order: GetEventID
UC->>Event: Get
break Event is not CANCELLED
  Note over UC: FailedPrecondition, no money moved
end
UC->>ResaleListing: ListByOrder
break one is allocated to a Won ResaleEntry whose Order is Pending
  Note over UC: FailedPrecondition, no money moved
end
UC->>Settlement: GetByOrderID
break no Settlement, Releasing or Released
  Note over UC: Internal, no money moved
end
UC->>Ticket: ListByOrder
UC->>Order: GetProviderRefund "the Order's own refund"
opt none made yet
  opt something left to refund
    opt no charge recorded on the Settlement
      UC->>Order: GetProviderChargeID
    end
    UC->>Order: CreateRefund "price of the Tickets still Issued, less settled partial disputes"
  end
end
UC->>Order: CommitRefund "a Held Settlement becomes Reversed"
opt FailedPrecondition, another refund got there first
  UC->>Order: Get
end
```

## Requirements

### Requirement: Reason and refundable order

Refund SHALL take an Order and the reason Cancellation, and SHALL act at the current time. It SHALL fail with InvalidArgument when no reason is given or the reason is Dispute; a dispute is settled by its outcome (DisputeUseCase.Settle), not by a refund. It SHALL read the Order with Order.Get, failing with NotFound when it does not exist. When the Order is already Refunded it SHALL return it unchanged and move no money. When the Order is not refundable it SHALL fail with FailedPrecondition.

#### Scenario: Reason missing

- **WHEN** Refund is called without a reason
- **THEN** it fails with InvalidArgument and nothing changes

#### Scenario: Dispute for an event still on sale

- **WHEN** Refund is called with the reason Dispute for a Paid Order whose Event is PUBLISHED
- **THEN** it fails with InvalidArgument and nothing changes

#### Scenario: Repeated refund

- **WHEN** Refund is called for an Order that is already Refunded
- **THEN** the Order is returned unchanged and no refund or claw-back is made

#### Scenario: Unknown order

- **WHEN** the Order does not exist
- **THEN** Refund fails with NotFound

### Requirement: No money moves while disputed or before the Event is CANCELLED

Refund SHALL read the Order's Disputes with Dispute.ListByOrder and fail with FailedPrecondition, moving no money, while the Order is disputed (an open or unsettled Dispute, Dispute "Unsettled outcome"): the dispute's answer and outcome decide the money. It SHALL read the Order's Event with Order.GetEventID and Event.Get, and fail with FailedPrecondition, moving no money, when that Event is not CANCELLED; a 中止 (cancellation) refund is only for a cancelled Event.

#### Scenario: Cancellation refund for an event still on sale

- **WHEN** Refund is called with the reason Cancellation for a Paid Order whose Event is PUBLISHED
- **THEN** it fails with FailedPrecondition, no money moves and the Order stays Paid

#### Scenario: Cancellation refund for a cancelled event

- **WHEN** Refund is called with the reason Cancellation for a Paid Order whose Event is CANCELLED
- **THEN** the Order is refunded

#### Scenario: Payment disputed

- **WHEN** Refund is called for a Paid Order of a CANCELLED Event that has an Open Dispute
- **THEN** it fails with FailedPrecondition, no money moves and the Order stays Paid

### Requirement: A refund already made is recorded without moving money

Refund SHALL first read the refund already made for the Order's own refund with Order.GetProviderRefund and, when there is one, move no more money and record that one.

#### Scenario: Refund already made

- **WHEN** Order.GetProviderRefund returns a refund already made for the Order's own refund
- **THEN** no more money is moved and that refund is recorded

### Requirement: Fan refunded the full amount

When no refund has been made yet, Refund SHALL read the Order's Tickets with Ticket.ListByOrder and refund the price of those that are still Issued — the Order's amount divided by its number of Tickets, times the number still Issued — less the amounts of the Order's settled partial Disputes, which the fan already got back, and not below 0, to the fan's original payment with Order.CreateRefund for the Order's own refund.

#### Scenario: Cancellation refund

- **WHEN** an event is cancelled and a 16000 yen Order is refunded
- **THEN** 16000 yen is refunded to the fan's card

#### Scenario: After a settled partial dispute

- **WHEN** an event is cancelled and a 10000 yen Order for 2 Issued Tickets has a settled partial Dispute of 5000 yen
- **THEN** 5000 yen is refunded to the fan's card

#### Scenario: Dispute

- **WHEN** Refund is called with the reason Dispute
- **THEN** no refund is issued to the fan, because Refund fails with InvalidArgument before any money moves

### Requirement: The refund is made against the Order's charge

Refund SHALL make its refund against the charge recorded on the Order's Settlement or, when none is recorded, the charge found by Order.GetProviderChargeID. It SHALL fail with FailedPrecondition when the Order's payment provider cannot issue refunds or the Order has no provider payment ID.

#### Scenario: No provider payment ID

- **WHEN** Refund has money to return for an Order that has no provider payment ID
- **THEN** Refund fails with FailedPrecondition

### Requirement: Resold and no longer Issued Tickets are not refunded

Tickets the fan resold through official resale were already refunded less the resale fee and are not refunded again. When no Ticket of the Order is Issued, it SHALL issue no refund.

#### Scenario: Cancellation after a resale

- **WHEN** an event is cancelled and a 10000 yen Order for 2 tickets, one of which was resold, is refunded
- **THEN** 5000 yen is refunded to the fan's card

#### Scenario: Every ticket resold

- **WHEN** an event is cancelled and every Ticket of the Order was resold
- **THEN** no refund is issued and the Order is recorded Refunded

### Requirement: Payout clawed back

Refund SHALL read the Order's Settlement with Settlement.GetByOrderID; every Paid Order has one. When it is Held, no payout is reversed and the Settlement is given to Order.CommitRefund as Held, so it becomes Reversed and is never paid out later. When it is already Reversed, as after every Ticket of the Order was resold, nothing is clawed back and no Settlement is given to Order.CommitRefund.

#### Scenario: Payout not yet released

- **WHEN** the Order's Settlement is Held
- **THEN** no payout is reversed and the Settlement becomes Reversed

#### Scenario: Settlement given up by resales

- **WHEN** the Order's Settlement was Reversed because every Ticket was resold
- **THEN** nothing is clawed back and the Order is recorded Refunded

### Requirement: An inconsistent or unreadable Settlement stops the refund

A missing Settlement of the Order SHALL be returned as Internal, since it means the stored records are inconsistent, and any other failure to read it SHALL be returned unchanged, with no money moved and nothing recorded. A Releasing or Released Settlement SHALL be returned as Internal, with no money moved: a CANCELLED Event is never eligible for release and cannot be cancelled once its payout is due, so such a Settlement means the stored records are inconsistent.

#### Scenario: Settlement unreadable

- **WHEN** Settlement.GetByOrderID fails with NotFound for a Paid Order
- **THEN** Refund fails with Internal, no money moves and the Order stays Paid

#### Scenario: Payout already released

- **WHEN** the Order's Settlement is Released
- **THEN** Refund fails with Internal, no money moves and the Order stays Paid

### Requirement: Refund recorded

After the money has moved, Refund SHALL record the refund with Order.CommitRefund — the Order Refunded with the reason Cancellation, the amount refunded, its provider refund ID and the current time, all of its Tickets Voided, its Settlement Reversed — and return the Refunded Order. When a money movement fails for good, its error SHALL be returned and nothing is recorded; a retried Refund refunds at most once.

#### Scenario: Tickets voided
- **WHEN** an Order with 2 Issued Tickets is refunded
- **THEN** the Order is Refunded and both Tickets are Voided

#### Scenario: Cancellation refund recorded
- **WHEN** a 6000 yen Order for 2 tickets, one of which was resold, is refunded
- **THEN** the Order is recorded Refunded with the reason Cancellation and the amount 3000 yen

#### Scenario: Dispute recorded
- **WHEN** Refund is called with the reason Dispute
- **THEN** nothing is recorded; a lost or accepted dispute is recorded by DisputeUseCase.Settle

#### Scenario: Retry after a failure
- **WHEN** a refund failed after the fan was refunded and is run again
- **THEN** the fan is not refunded a second time and the refund is recorded

### Requirement: A refused Order.CommitRefund returns the Refunded Order or the error

When Order.CommitRefund fails with FailedPrecondition because another refund of the same Order got there first, Refund SHALL read the Order again with Order.Get and return it when it is Refunded; when it is not (a Dispute opened since the check, for one), Refund SHALL return the error and record nothing.

#### Scenario: Concurrent refund
- **WHEN** Order.CommitRefund fails with FailedPrecondition
- **THEN** Refund returns the Order as it is now stored

#### Scenario: Disputed after the check
- **WHEN** a Dispute opens on a Paid Order after Refund checked for one and Order.CommitRefund refuses
- **THEN** Refund fails with FailedPrecondition and the Order stays Paid

### Requirement: A started refund runs to its end

The refund SHALL run to its end once it started, also when the admin's call is gone: a step that fails temporarily SHALL be tried again, so a refund the fan received is recorded without another call. When it has not ended 8 seconds after Refund began to wait for it, Refund SHALL fail with Unavailable while the refund goes on. A refund that was refused SHALL NOT keep a later Refund of the same Order from being tried.

#### Scenario: Database unreachable after the refund
- **WHEN** the fan's card was refunded and the refund cannot be recorded for a minute
- **THEN** the Order becomes Refunded once the database answers, without another Refund

#### Scenario: Refund after a dispute was won
- **WHEN** a Refund was refused because a Dispute opened, the Dispute is settled as Won, and Refund is called again
- **THEN** the Order is refunded

### Requirement: No refund while a resale of the Order is being completed

Refund SHALL fail with FailedPrecondition, moving no money, while a ResaleListing of one of the Order's Tickets (ResaleListing.ListByOrder) is allocated to a Won ResaleEntry whose Order is Pending: the User who won may already be charged, and the resale itself refunds the User who listed the Ticket. Refund called after that Order is Paid or Void SHALL refund what the sale left.

#### Scenario: Concert cancelled while a resale is being completed
- **WHEN** the User who won a resale was charged for one of the Order's 2 tickets, the concert is cancelled before the tickets are handed over, and an admin refunds the Order
- **THEN** Refund fails with FailedPrecondition, and a Refund after the sale is completed returns the price of the other ticket only
