# Spec Delta

## MODIFIED Requirements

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

### Requirement: One failure does not block the others

A Settlement whose evaluation, claim or release fails SHALL NOT stop the others. A failure with Unavailable or DeadlineExceeded SHALL be tried up to 3 times in total. After the others, ReleaseDueSettlements SHALL fail with the failures, so they are reported for an admin. When Settlement.ListHeld or Settlement.ListReleasing fails, ReleaseDueSettlements SHALL fail with that error.

#### Scenario: One payout fails

- **WHEN** the release of one Settlement fails
- **THEN** the other due Settlements are still released
