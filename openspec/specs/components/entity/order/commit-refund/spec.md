# Order.CommitRefund

## Purpose

Records a completed refund: the Order becomes Refunded with its provider refund ID, all its Tickets become Voided, and its Settlement, if any, becomes Reversed with the provider payout reversal IDs of its splits.

## Requirements

### Requirement: Refund recorded together

CommitRefund SHALL set the Order to Refunded with the given reason, amount, provider refund ID and refund time, set every Issued Ticket of the Order to Voided, set every Listed ResaleListing of those Tickets to Cancelled, and, when a Settlement is given, set it to Reversed from the status given and record each given split's provider payout reversal ID, and, when a Dispute is given, record its settle time, all together or not at all.

#### Scenario: Refund recorded
- **WHEN** CommitRefund is called for a Paid Order with 2 Issued Tickets and a Settlement read as Released, with the reason Dispute, the amount 0 and the provider payout reversal IDs
- **THEN** the Order is Refunded with the reason Dispute, the amount 0 and the refund time, both Tickets are Voided and the Settlement is Reversed with its provider payout reversal IDs

#### Scenario: Ticket on resale
- **WHEN** CommitRefund is called for a Paid Order with 2 Issued Tickets, one of them Listed for resale
- **THEN** both Tickets are Voided and the listing is Cancelled

#### Scenario: Failure changes nothing
- **WHEN** recording any part of the refund fails
- **THEN** the Order, its Tickets, their listings and its Settlement keep their earlier states

### Requirement: CommitRefund takes the Order and the refund to record

CommitRefund SHALL take an Order, the refund's reason (Cancellation or Dispute), the amount refunded to the user's card, the provider refund ID and the time, and, optionally, a Settlement with the status the caller read it in (Held, when nothing was clawed back, or Released, when every paid split was) and each split's provider payout reversal ID, and, for the reason Dispute, the Dispute it settles.

#### Scenario: Cancellation refund recorded
- **WHEN** CommitRefund is called for a Paid Order with a Settlement read as Held, the reason Cancellation and the amount 6000 yen
- **THEN** the Order is Refunded with the reason Cancellation, the amount 6000 yen and its provider refund ID, and the Settlement is Reversed

### Requirement: A chargeback or an empty refund records no refunded money

CommitRefund's amount SHALL be 0 and its provider refund ID SHALL be empty when nothing was left to refund or the reason is Dispute on a chargeback, where the money went back to the fan through the card issuer; for an accepted inquiry the amount and provider refund ID are those of the refund the platform made.

#### Scenario: Dispute recorded
- **WHEN** CommitRefund is called with the reason Dispute, the amount 0, no provider refund ID and the Lost Dispute it settles
- **THEN** the Order is Refunded with the reason Dispute and the amount 0, and the Dispute has its settle time

### Requirement: What recording a refund leaves unchanged

When no Settlement is given, only the Order, its Tickets and their listings SHALL change. A Ticket already Voided by a resale and its Sold listing SHALL stay as they are.

#### Scenario: No settlement
- **WHEN** CommitRefund is called without a Settlement
- **THEN** the Order is Refunded and its Tickets are Voided

#### Scenario: Ticket resold earlier
- **WHEN** CommitRefund is called for a Paid Order with 1 Issued Ticket and 1 Ticket Voided by a resale
- **THEN** the Issued Ticket is Voided and the resold Ticket's Sold listing is unchanged

### Requirement: CommitRefund refuses an incomplete refund or a moved Settlement

CommitRefund SHALL fail with InvalidArgument, changing nothing, when the refund is not complete (Order, "A refund to record is complete"): no reason is given, the amount is below 0, or a Settlement is given in a status other than Held or Released; and with FailedPrecondition when the given Settlement is no longer in the status given (Releasing, Reversed, or the other of Held and Released), and then changes nothing.

#### Scenario: Reason missing
- **WHEN** CommitRefund is called without a reason
- **THEN** it fails with InvalidArgument and the Order stays Paid

#### Scenario: Amount below zero
- **WHEN** CommitRefund is called with an amount below 0
- **THEN** it fails with InvalidArgument and the Order stays Paid

#### Scenario: Settlement already reversed
- **WHEN** the given Settlement is already Reversed
- **THEN** CommitRefund fails with FailedPrecondition and changes nothing

#### Scenario: Settlement claimed after it was read
- **WHEN** a Settlement read as Held is given and a release has since made it Releasing
- **THEN** CommitRefund fails with FailedPrecondition, the Order stays Paid and the Settlement stays Releasing

### Requirement: The Order's status decides what a recorded refund does

What the refund CommitRefund records does SHALL follow the Order rule "What recording a refund does by the Order's status" or "Recording a refund on an Order that is not Paid", judged on the Order's status and Disputes when the refund is recorded. When the Order is Pending or Void, CommitRefund SHALL fail with FailedPrecondition and change nothing: such an Order was never paid, so a refund recorded against it is an error, not a repeat.

#### Scenario: Order never paid
- **WHEN** CommitRefund is called for an Order that is Pending or Void
- **THEN** it fails with FailedPrecondition, nothing changes and nothing is announced

### Requirement: A Dispute blocks a Cancellation that moved no money

CommitRefund SHALL fail with FailedPrecondition, changing nothing, for a Paid Order that has an open or unsettled Dispute when the reason is Cancellation and no provider refund ID is given: the Dispute decides the money. A Cancellation with a provider refund ID is recorded whatever the Disputes are, because its money already moved.

#### Scenario: Disputed order with nothing refunded
- **WHEN** CommitRefund is called with the reason Cancellation, the amount 0 and no provider refund ID for a Paid Order with an Open Dispute
- **THEN** it fails with FailedPrecondition and the Order stays Paid

#### Scenario: Disputed order already refunded at the provider
- **WHEN** CommitRefund is called with the reason Cancellation, the amount 3000 yen and a provider refund ID for a Paid Order with an Open Dispute
- **THEN** the Order is Refunded

### Requirement: A refunded Order keeps its first refund

When the Order is already Refunded, because an earlier call made it so, CommitRefund SHALL change nothing else, keep the first refund's reason, amount, provider refund ID and refund time, and still record a given Dispute's settle time; with a Settlement given it fails with FailedPrecondition when that Settlement is no longer in the status given.

#### Scenario: Order already refunded
- **WHEN** CommitRefund is called without a Settlement for an Order that is already Refunded, with another amount
- **THEN** nothing changes and the first refund's reason, amount and time are kept

### Requirement: A given Dispute is settled with the refund

A given Dispute SHALL be settled as the Dispute rule "Settled by a refund of its Order" decides: CommitRefund SHALL fail, changing nothing, with NotFound when the Dispute is not one of the Order's, and with FailedPrecondition when it is Open, Contested or Won; a Dispute already settled keeps its settle time.

#### Scenario: Second dispute on a refunded order
- **WHEN** CommitRefund is called without a Settlement for an Order already Refunded, with another Lost Dispute
- **THEN** the first refund is kept and that Dispute has its settle time

### Requirement: CommitRefund fails for an unknown Order

When no Order has the given id, CommitRefund SHALL fail with NotFound and change nothing.

#### Scenario: Unknown order
- **WHEN** CommitRefund is called with an id no Order has
- **THEN** it fails with NotFound and nothing is announced

### Requirement: A recorded refund is announced with it

When CommitRefund makes the Order Refunded, it SHALL announce the Order as refunded (Order.Refunded) together with the refund: both are stored or neither is. When the Order is already Refunded, CommitRefund SHALL announce nothing. When the announcement cannot be recorded, CommitRefund SHALL fail with Unavailable and change nothing.

#### Scenario: Refund announced
- **WHEN** CommitRefund makes a Paid Order Refunded
- **THEN** the Order is announced as refunded once

#### Scenario: Recorded twice
- **WHEN** CommitRefund is called again for an Order that is already Refunded
- **THEN** nothing is announced and the first refund's reason, amount and time are kept

#### Scenario: Announcement cannot be recorded
- **WHEN** the refund announcement cannot be recorded
- **THEN** CommitRefund fails with Unavailable and the Order stays Paid
