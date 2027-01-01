# components/usecase/dispute/settle Specification

## Purpose
DisputeUseCase.Settle applies the outcome of a Dispute: a Won one changes nothing else, unless a refund for a 中止 (cancellation) became owed meanwhile; a Lost or Accepted one claws back the Organizer's share and, when it covers the whole Order, voids the Order's Tickets and records the Order Refunded with the reason Dispute.

```mermaid
sequenceDiagram
autonumber
participant UC as DisputeUseCase.Settle
participant Dispute
participant Order
participant Event
participant Settlement
Note over UC: Settles of Disputes of one Order run one after the other
opt outcome Won, a refunded inquiry
  UC->>Dispute: ListByOrder
  UC->>Order: GetProviderRefund
  UC->>Dispute: Accept "then start the Lost settlement"
end
UC->>Dispute: Sync
alt Won
  UC->>Order: Get
  UC->>Order: GetEventID
  UC->>Event: Get
  opt Event CANCELLED and Order Paid
    Note over UC: refund owed, page an admin
  end
else Lost or Accepted
  UC->>Order: Get
  UC->>Order: GetEventID
  UC->>Event: Get
  UC->>Order: GetProviderRefund "own refund, and the inquiry's"
  opt own refund made
    Note over UC: fan paid twice, page an admin
  end
  UC->>Settlement: GetByOrderID
  alt Releasing
    Note over UC: read again every 10 minutes, at most 12 hours
  else whole Order, Held
    UC->>Order: CommitRefund "Settlement given as Held"
  else whole Order, Released
    loop each paid split not yet reversed
      UC->>Settlement: ReversePayout
    end
    UC->>Order: CommitRefund "Settlement given as Released"
  else whole Order, Reversed
    UC->>Order: CommitRefund "no Settlement"
  else partial, Held
    UC->>Settlement: GiveUpDisputedShare
  else partial, Released
    loop each paid split
      UC->>Settlement: ReversePayout "the Organizer's share"
    end
    UC->>Dispute: MarkSettled
  else partial, Reversed
    UC->>Dispute: MarkSettled "nothing to take back"
  end
end
```

## Requirements

### Requirement: Outcome recorded from the provider

Settle SHALL take an Order, a provider dispute ID and an outcome: Won, Lost, or Accepted when Respond or SubmitEvidence accepted it. It SHALL sync the Dispute with Dispute.Sync, which records the provider's outcome. When the Dispute is Accepted and the outcome given is Won, as for an inquiry that closed after its refund, Settle SHALL change nothing else.

#### Scenario: Contested dispute won
- **WHEN** Settle runs with Won for a Contested Dispute of a PUBLISHED Event
- **THEN** the Dispute is Won and the Order, its Tickets and its Settlement are unchanged

#### Scenario: Accepted inquiry closed
- **WHEN** Settle runs with Won for an Accepted inquiry that the provider closed after its refund
- **THEN** nothing changes

### Requirement: Settle runs once per outcome and refuses a late win

Settle SHALL run at most once per provider dispute and outcome, Lost and Accepted counting as one, and end within 14 days. When Dispute.Sync fails with FailedPrecondition because a Lost Dispute is reported Won, Settle SHALL end with that error, so an admin is paged, and move no money.

#### Scenario: Late win
- **WHEN** Settle runs with Won for a Lost Dispute
- **THEN** it fails with FailedPrecondition and no money moves

### Requirement: A refunded inquiry is accepted

When, with the outcome Won, the named inquiry is Open, Contested, or Accepted and not settled, and either its Dispute's refund or what was refunded without the platform, less what answered the Order's other inquiries, returned at least the disputed amount, Settle SHALL record the inquiry Accepted with Dispute.Accept, start its settlement with the outcome Lost and end, and that settlement records this refund.

#### Scenario: Inquiry refunded outside the platform
- **WHEN** an admin refunds the disputed 10000 yen of a Contested inquiry in the payment provider's dashboard and Settle runs with Won
- **THEN** the inquiry is Accepted and its settlement with the outcome Lost starts

### Requirement: Settle reads an inquiry's refunds before recording a win

With the outcome Won, before it syncs, Settle SHALL look at the Order's Disputes with Dispute.ListByOrder. For the named inquiry, when it is Open, Contested, or Accepted and not settled, it SHALL read the Dispute's refund and, when there is none, what was refunded without the platform with Order.GetProviderRefund: the payment provider closes a refunded inquiry the same way as a won one.

#### Scenario: Contested inquiry reported won
- **WHEN** Settle runs with Won for a Contested inquiry that has no refund of its own
- **THEN** before it syncs, it reads what was refunded without the platform with Order.GetProviderRefund

### Requirement: A refund made without the platform answers each inquiry once

The amounts of the Order's other inquiries accepted without a refund of their own SHALL be taken off what was refunded without the platform, so that it answers each inquiry once.

#### Scenario: Another inquiry already accepted without its own refund
- **WHEN** 10000 yen was refunded without the platform and another inquiry of the Order, for 4000 yen, is accepted without a refund of its own
- **THEN** 4000 yen is taken off, so 6000 yen counts for the named inquiry

### Requirement: A won inquiry with no refund stays Won and a short refund is paged

When Settle, running with Won, found no refund for the named inquiry, the inquiry is an ordinary Won one and Settle goes on. When it found a refund below the disputed amount, Settle SHALL end with FailedPrecondition, so an admin is paged, and change nothing.

#### Scenario: Inquiry closed with no refund
- **WHEN** Settle runs with Won for a Contested inquiry that has no refund of any kind
- **THEN** the Dispute is recorded Won and the money stays

#### Scenario: Inquiry partly refunded outside the platform
- **WHEN** only 4000 yen of a 10000 yen inquiry was refunded in the dashboard and Settle runs with Won
- **THEN** Settle fails with FailedPrecondition and the Dispute is unchanged

### Requirement: A won dispute leaves the money, unless a cancellation refund is owed

For a Won Dispute, Settle SHALL read the Order with Order.Get and its Event with Order.GetEventID and Event.Get. When the Order is Paid and the Event is CANCELLED, the fan is owed a 中止 refund that could not be made while the payment was disputed: Settle SHALL end with FailedPrecondition, so an admin is paged to refund it, and move no money itself.

#### Scenario: Cancelled while contested
- **WHEN** Settle runs with Won for a Dispute whose Paid Order's Event was CANCELLED after the evidence was submitted
- **THEN** Settle fails with FailedPrecondition, no money moves and the Order stays Paid

### Requirement: Lost or accepted settles the Organizer's share

For a Lost or Accepted Dispute that covers the whole Order, Settle SHALL record the refund with Order.CommitRefund, with the reason Dispute, the amount and provider refund ID of the accepted inquiry's refund or 0 and none for a chargeback, and the Dispute marked settled:

- **Held**: with the Settlement given as Held, so it becomes Reversed and is never paid out.
- **Reversed**: record without a Settlement.

#### Scenario: Inquiry accepted
- **WHEN** Settle runs with Accepted for a whole-order inquiry whose 10000 yen refund Respond made, on an Order whose Settlement is Held
- **THEN** the Settlement is Reversed and the Order is Refunded with the reason Dispute, the amount 10000 yen and that refund's provider refund ID

#### Scenario: Lost before the payout
- **WHEN** Settle runs with Lost for a whole-order chargeback whose Settlement is Held
- **THEN** the Settlement is Reversed, the Order's Issued Tickets are Voided, the Order is Refunded with the reason Dispute and the amount 0, and the Dispute is settled

#### Scenario: Second lost dispute
- **WHEN** Settle runs with Lost for a second whole-order Dispute on an Order already Refunded with the reason Dispute
- **THEN** nothing more is clawed back, the first refund is kept and the second Dispute is settled

### Requirement: A paid-out share is clawed back before the refund is recorded

For a Lost or Accepted Dispute that covers the whole Order, when its Settlement is **Released**, Settle SHALL claw back what is left of each paid split, its amount less the claw-backs already made for partial Disputes, with Settlement.ReversePayout for the Order's refund, then record with the Settlement given as Released and the provider payout reversal IDs.

#### Scenario: Lost after the payout
- **WHEN** Settle runs with Lost for a whole-order Dispute whose Settlement is Released with a 9500 yen split
- **THEN** 9500 yen is clawed back from the Organizer, the Settlement is Reversed and the Order is Refunded

#### Scenario: Whole dispute after a partial claw-back
- **WHEN** Settle runs with Lost for a whole-order Dispute on an Order whose 9500 yen payout already had 4750 yen clawed back for a partial Dispute
- **THEN** the remaining 4750 yen is clawed back and the Order is Refunded

### Requirement: Settle reads what a Lost or Accepted Dispute's settlement needs

For a Lost or Accepted Dispute, Settle SHALL read the Order with Order.Get, its Event with Order.GetEventID and Event.Get, the Order's own refund and, for an accepted inquiry, the Dispute's refund or else one made without the platform with Order.GetProviderRefund, and its Settlement with Settlement.GetByOrderID. A Releasing Settlement SHALL be read again every 10 minutes until its release ends, at most 12 hours.

#### Scenario: Release under way
- **WHEN** Settle runs with Accepted while the Order's Settlement is Releasing, and the release then makes it Released
- **THEN** the paid split is clawed back and the Order is Refunded

### Requirement: A partial Dispute takes back only the Organizer's share

For a partial Lost or Accepted Dispute, the Order and its Tickets SHALL stay as they are and only the Organizer's share is taken back: from a Held Settlement with Settlement.GiveUpDisputedShare, which also marks the Dispute settled; from a Released one with Settlement.ReversePayout for the Dispute and the share, spread over the paid splits, followed by Dispute.MarkSettled with the reversal IDs; from a Reversed one, which has nothing left to take back, with Dispute.MarkSettled alone.

#### Scenario: Partial dispute lost before the payout
- **WHEN** Settle runs with Lost for a Dispute of 5000 yen on an Order of 10000 yen whose Held Settlement has a split of 9500 yen
- **THEN** the split becomes 4750 yen, the Order stays Paid with its Tickets Issued, and the Dispute is settled

#### Scenario: Partial dispute lost after the payout
- **WHEN** Settle runs with Lost for a Dispute of 5000 yen on an Order of 10000 yen whose Released Settlement paid 9500 yen
- **THEN** 4750 yen is clawed back for the Dispute, the Order stays Paid and the Dispute is settled with that reversal

### Requirement: Settle reads again when the Settlement changed under it

When the compare-and-set of Order.CommitRefund or Settlement.GiveUpDisputedShare fails with FailedPrecondition because the Settlement's status changed or, for Settlement.GiveUpDisputedShare, because another partial Dispute settled meanwhile and this Dispute now covers the whole claim, Settle SHALL read again and settle from what it then finds, as the whole Order's Dispute in the latter case.

#### Scenario: Released between the read and the record
- **WHEN** Settle read the Settlement as Held and Order.CommitRefund fails with FailedPrecondition because a release claimed it
- **THEN** Settle reads it again, waits for the release, claws back the paid split and records the refund

### Requirement: A Dispute on an Order already refunded pages an admin

When a Lost or Accepted Dispute is settled and the Order's own refund had been made, the fan got the money twice: Settle SHALL still settle the Organizer's share and then end with FailedPrecondition, so an admin is paged.

#### Scenario: Partial dispute after a cancellation refund
- **WHEN** Settle runs with Lost for a Dispute of 5000 yen on a 10000 yen Order refunded for a 中止, whose Settlement is Reversed
- **THEN** the Dispute is settled with no claw-back and Settle fails with FailedPrecondition so an admin is paged

#### Scenario: Lost after a cancellation refund
- **WHEN** Settle runs with Lost for a contested Dispute on an Order already refunded for a 中止
- **THEN** nothing more is clawed back and Settle fails with FailedPrecondition so an admin is paged

### Requirement: A partial Dispute on a cancelled event leaves the rest to an admin

When a partial Dispute is settled while the Order's Event is CANCELLED and the Order is still Paid, the rest of the 中止 refund is owed: Settle SHALL end with FailedPrecondition, so an admin refunds it.

#### Scenario: Partial dispute on a cancelled concert
- **WHEN** Settle runs with Accepted for a Dispute of 5000 yen on a Paid 10000 yen Order whose Event is CANCELLED
- **THEN** the Organizer's share is taken back, the Dispute is settled, and Settle fails with FailedPrecondition so an admin refunds the rest

### Requirement: Settles of one Order run one at a time

Settles of Disputes of the same Order SHALL run one after the other, each counting what the one before it settled, so the Organizer never gives back more than its share of the Order.

#### Scenario: Two partial disputes closed at once
- **WHEN** two partial Disputes of one Order, whose Settlement is Released, are Lost at the same moment
- **THEN** the second Settle takes back a share computed after the first one is settled
