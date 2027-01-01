# SettlementUseCase.ReleaseDueSettlements

## Purpose

SettlementUseCase.ReleaseDueSettlements claims every Held Settlement whose event is not CANCELLED and started more than 7 days ago, whose Order is not disputed and whose Organizer can receive payouts, and starts SettlementUseCase.Release to pay it out.

```mermaid
sequenceDiagram
autonumber
participant UC as SettlementUseCase.ReleaseDueSettlements
participant Settlement
participant Order
participant Event
participant Dispute
participant PayoutAccount
Note over UC: runs every 5 minutes
UC->>Settlement: ListReleasing
break ListReleasing fails
  Note over UC: fail, start nothing
end
loop each Releasing Settlement
  UC->>UC: Release "start; nothing when this claim's Release already ran"
end
UC->>Settlement: ListHeld
break ListHeld fails
  Note over UC: fail, claim nothing
end
loop each Held Settlement, a failed one does not stop the others
  UC->>Order: Get
  UC->>Event: Get
  UC->>Event: GetEventStartTime
  UC->>Dispute: ListByOrder
  break event does not exist, is CANCELLED, is not 7 days past its start, or the Order is disputed
    Note over UC: skip or withhold
  end
  UC->>PayoutAccount: GetByOrganizerID
  UC->>PayoutAccount: GetStatus "when the refresh fails, fail this Settlement and leave it Held"
  break no payout account, or not Active
    Note over UC: withhold without failing
  end
  break splits break the Settlement split rules
    Note over UC: fail that Settlement, it stays Held
  end
  UC->>Settlement: Claim "under a new release claim"
  break FailedPrecondition, no longer Held or now disputed
    Note over UC: skip
  end
  UC->>UC: Release "start"
end
```

## Requirements

### Requirement: Payout waits for the Organizer's payout account

ReleaseDueSettlements SHALL withhold the Settlement, without failing it, when the Organizer has no payout account, found with PayoutAccount.GetByOrganizerID, or when the account is not Active. It SHALL refresh the account's status with PayoutAccount.GetStatus before deciding, and when the refresh fails it SHALL fail that Settlement, leaving it Held.

#### Scenario: No payout account

- **WHEN** the Organizer has no payout account
- **THEN** the Settlement stays Held and is tried again on the next run

#### Scenario: Onboarding not complete

- **WHEN** the Organizer's payout account is Pending or Restricted
- **THEN** the Settlement stays Held

#### Scenario: Account status cannot be read
- **WHEN** PayoutAccount.GetStatus keeps failing for a due Settlement
- **THEN** nothing is paid for it, it stays Held and the run is reported for an admin

### Requirement: A Settlement with invalid splits fails and stays Held

For an eligible Settlement with an Active payout account, ReleaseDueSettlements SHALL fail that Settlement, leaving it Held, when its splits break the Settlement split rules against the Order's amount.

#### Scenario: Invalid splits

- **WHEN** a due Settlement has no split
- **THEN** nothing is paid and it stays Held

### Requirement: Pay out and mark Released

For an eligible Settlement with an Active payout account whose splits keep the Settlement split rules against the Order's amount, ReleaseDueSettlements SHALL claim it with Settlement.Claim under a new release claim and start SettlementUseCase.Release for the Order and that claim, which pays it out. When Settlement.Claim fails with FailedPrecondition, because the Settlement is no longer Held or its Order got an open or unsettled Dispute, the Settlement is skipped without error.

#### Scenario: Settlement released

- **WHEN** a Held Settlement's event started 8 days ago and the Organizer's payout account is Active
- **THEN** it is claimed, SettlementUseCase.Release starts for it, its split is paid to the Organizer's payout account and it is Released

#### Scenario: Released concurrently

- **WHEN** Settlement.Claim fails with FailedPrecondition
- **THEN** the Settlement is skipped and no error is raised

### Requirement: A Releasing Settlement's Release is started again on every run

On every run ReleaseDueSettlements SHALL also list the Releasing Settlements with Settlement.ListReleasing and start SettlementUseCase.Release for each one's Order and release claim, which starts nothing when that Release already ran, so a claim whose Release was never started is paid out by a later run.

#### Scenario: Claimed but not started

- **WHEN** a run claimed a Settlement and stopped before starting its Release
- **THEN** the next run finds it Releasing and starts its Release

### Requirement: One failure does not block the others

A Settlement whose evaluation, claim or release fails SHALL NOT stop the others. A failure with Unavailable or DeadlineExceeded SHALL be tried up to 3 times in total. After the others, ReleaseDueSettlements SHALL fail with the failures, so they are reported for an admin. When Settlement.ListHeld or Settlement.ListReleasing fails, ReleaseDueSettlements SHALL fail with that error.

#### Scenario: One payout fails

- **WHEN** the release of one Settlement fails
- **THEN** the other due Settlements are still released

### Requirement: Release 7 days after the event's current start, not while disputed

ReleaseDueSettlements SHALL run every 5 minutes over the Settlements from Settlement.ListHeld. It SHALL withhold a Settlement, without failing it, unless it is eligible for release with a dispute buffer of 7 days after the event's current start time. The Settlement of a CANCELLED Event is withheld on every run and stays Held. A Settlement whose Order has an open or unsettled Dispute is withheld until no such Dispute is left. A Settlement whose event does not exist is skipped.

#### Scenario: Before the event plus 7 days

- **WHEN** the event started 3 days ago
- **THEN** the Settlement stays Held

#### Scenario: Event start unknown

- **WHEN** the event has no start time
- **THEN** the Settlement stays Held

#### Scenario: Cancelled event past the buffer

- **WHEN** a Held Settlement's event is CANCELLED, it started 8 days ago and the Organizer's payout account is Active
- **THEN** nothing is paid, no error is raised for the Settlement and it stays Held

#### Scenario: Disputed payment past the buffer

- **WHEN** a Held Settlement's event started 8 days ago and its Order has a Contested Dispute
- **THEN** it is not claimed and stays Held

#### Scenario: Lost dispute not yet settled

- **WHEN** a Held Settlement's Order has a Lost Dispute whose settlement has not been applied yet
- **THEN** it is not claimed and stays Held until the Dispute is settled

### Requirement: Eligibility for release is judged from facts read on every run

For each Settlement from Settlement.ListHeld, ReleaseDueSettlements SHALL read the Order with Order.Get, the event's current publish state with Event.Get, the event's current start time with Event.GetEventStartTime and the Order's Disputes with Dispute.ListByOrder. All of them are read for each Settlement on every run, so a start time filled in after the purchase, a cancellation made after the purchase and a dispute opened, closed or settled apply from the next such read.

#### Scenario: Start time filled in after the purchase

- **WHEN** the event had no start time when the Order was paid and its start time is later set to 8 days ago
- **THEN** on the next run the Settlement is eligible for release

#### Scenario: Dispute won

- **WHEN** the Order's only Dispute becomes Won
- **THEN** the next run claims and releases the Settlement
