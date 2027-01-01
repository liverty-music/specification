## MODIFIED Requirements

### Requirement: Refund recorded

After the money has moved, Refund SHALL record the refund with Order.CommitRefund — the Order Refunded with the reason Cancellation, the amount refunded, its provider refund ID and the current time, all of its Tickets Voided, its Settlement Reversed — and return the Refunded Order. When Order.CommitRefund fails with FailedPrecondition because another refund of the same Order got there first, Refund SHALL read the Order again with Order.Get and return it when it is Refunded; when it is not (a Dispute opened since the check, for one), Refund SHALL return the error and record nothing. When a money movement fails for good, its error SHALL be returned and nothing is recorded; a retried Refund refunds at most once.

The refund SHALL run to its end once it started, also when the admin's call is gone: a step that fails temporarily SHALL be tried again, so a refund the fan received is recorded without another call. When it has not ended 8 seconds after Refund began to wait for it, Refund SHALL fail with Unavailable while the refund goes on. A refund that was refused SHALL NOT keep a later Refund of the same Order from being tried.

#### Scenario: Tickets voided
- **WHEN** an Order with 2 Issued Tickets is refunded
- **THEN** the Order is Refunded and both Tickets are Voided

#### Scenario: Disputed after the check
- **WHEN** a Dispute opens on a Paid Order after Refund checked for one and Order.CommitRefund refuses
- **THEN** Refund fails with FailedPrecondition and the Order stays Paid

#### Scenario: Cancellation refund recorded
- **WHEN** a 6000 yen Order for 2 tickets, one of which was resold, is refunded
- **THEN** the Order is recorded Refunded with the reason Cancellation and the amount 3000 yen

#### Scenario: Dispute recorded
- **WHEN** Refund is called with the reason Dispute
- **THEN** nothing is recorded; a lost or accepted dispute is recorded by DisputeUseCase.Settle

#### Scenario: Concurrent refund
- **WHEN** Order.CommitRefund fails with FailedPrecondition
- **THEN** Refund returns the Order as it is now stored

#### Scenario: Retry after a failure
- **WHEN** a refund failed after the fan was refunded and is run again
- **THEN** the fan is not refunded a second time and the refund is recorded

#### Scenario: Database unreachable after the refund
- **WHEN** the fan's card was refunded and the refund cannot be recorded for a minute
- **THEN** the Order becomes Refunded once the database answers, without another Refund

#### Scenario: Refund after a dispute was won
- **WHEN** a Refund was refused because a Dispute opened, the Dispute is settled as Won, and Refund is called again
- **THEN** the Order is refunded

## ADDED Requirements

### Requirement: No refund while a resale of the Order is being completed

Refund SHALL fail with FailedPrecondition, moving no money, while a ResaleListing of one of the Order's Tickets (ResaleListing.ListByOrder) is allocated to a Won ResaleEntry whose Order is Pending: the User who won may already be charged, and the resale itself refunds the User who listed the Ticket. Refund called after that Order is Paid or Void SHALL refund what the sale left.

#### Scenario: Concert cancelled while a resale is being completed
- **WHEN** the User who won a resale was charged for one of the Order's 2 tickets, the concert is cancelled before the tickets are handed over, and an admin refunds the Order
- **THEN** Refund fails with FailedPrecondition, and a Refund after the sale is completed returns the price of the other ticket only
