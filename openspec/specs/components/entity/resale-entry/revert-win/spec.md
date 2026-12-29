# components/entity/resale-entry/revert-win Specification

## Purpose
Makes a Won ResaleEntry Lost, and its Pending Order Void, when its Order issued no tickets: it could not be charged, its concert was cancelled before the charge, or a listing allocated to it was cancelled after the charge, which was refunded. The listings allocated to it that are still Listed are then free for the next draw.

## Requirements

### Requirement: Revert a resale win that issued no tickets

RevertWin SHALL take a ResaleEntry and a lost reason, "card could not be charged", "payment not completed before the show", "concert cancelled" or "listing cancelled" (a win whose charge was refunded because a listing allocated to it was cancelled), and, in one indivisible step, make a Won entry whose Order is Pending Lost with that lost reason, make its Order Void and make the listings allocated to it that are still Listed free for a draw again.

#### Scenario: Win reverted
- **WHEN** RevertWin is called for a Won entry allocated two listings whose Order is Pending
- **THEN** the entry is Lost with the lost reason "card could not be charged", its Order is Void and both listings are free for the next draw

#### Scenario: Listing cancelled
- **WHEN** RevertWin is called with the lost reason "listing cancelled" for a Won entry allocated two listings, one of them Cancelled, whose Order is Pending
- **THEN** the entry is Lost with the lost reason "listing cancelled", its Order is Void, the Listed listing is free for the next draw and the Cancelled one stays Cancelled

### Requirement: RevertWin changes only a Won entry with a Pending Order

RevertWin SHALL change nothing and succeed when the ResaleEntry it takes is already Lost. It SHALL fail with FailedPrecondition and change nothing when the entry's Order is Paid or Refunded, or when the entry is Entered, Lapsed or Withdrawn, and with NotFound when no entry has the id.

#### Scenario: Already reverted
- **WHEN** RevertWin is called again for the same entry
- **THEN** it succeeds and nothing changes

#### Scenario: Win already issued
- **WHEN** the Won entry's Order is Paid
- **THEN** RevertWin fails with FailedPrecondition and nothing changes

#### Scenario: Unknown entry
- **WHEN** no entry has the id
- **THEN** RevertWin fails with NotFound

### Requirement: A reverted resale win is announced with the change

When RevertWin makes an entry Lost, it SHALL announce the entry as lost (ResaleEntry.Lost), as it is after the change, together with the change: both are stored or neither is. When it changes nothing it SHALL announce nothing. When the announcement cannot be recorded, RevertWin SHALL fail with Unavailable and change nothing.

#### Scenario: Win reverted and announced
- **WHEN** RevertWin makes a Won entry Lost
- **THEN** the entry is announced as lost once, carrying it as Lost

#### Scenario: Announcement cannot be recorded
- **WHEN** the announcement of a reverted win cannot be recorded
- **THEN** RevertWin fails with Unavailable, the entry stays Won and its Order stays Pending
