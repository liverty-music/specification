# Settlement.MarkReleased

## Purpose

Records that a Held Settlement was paid out: its provider charge ID, release time and each split's provider payout ID.

## Requirements

### Requirement: Release recorded once, from Releasing

MarkReleased SHALL take a Settlement and its release claim, and set the Settlement, Releasing under that release claim, to Released with the given provider charge ID and release time, and record each given split's provider payout ID, all together or not at all. When the Settlement is already Released under that release claim with the same provider payout IDs, as when the release was recorded but its caller did not learn it, MarkReleased SHALL change nothing and succeed.

#### Scenario: Releasing settlement released

- **WHEN** MarkReleased is called for a Releasing Settlement
- **THEN** it is Released with its provider charge ID, release time and provider payout IDs

#### Scenario: Failure changes nothing

- **WHEN** recording any split's provider payout ID fails
- **THEN** the Settlement stays Releasing, with no provider charge ID or release time recorded and no split's provider payout ID recorded

#### Scenario: Recorded before a lost response

- **WHEN** MarkReleased is called again under the same release claim with the same provider payout IDs for a Settlement it already made Released
- **THEN** nothing changes and the call succeeds

### Requirement: MarkReleased refuses a Settlement that is not Releasing

Unless the Settlement is already Released under the given release claim with the same provider payout IDs, MarkReleased SHALL fail with FailedPrecondition, changing nothing, when the Settlement is not Releasing under that release claim, or no Settlement has the id.

#### Scenario: Not claimed

- **WHEN** the Settlement is Held, Released or Reversed
- **THEN** MarkReleased fails with FailedPrecondition and changes nothing

#### Scenario: Unknown id

- **WHEN** no Settlement has the id
- **THEN** MarkReleased fails with FailedPrecondition
