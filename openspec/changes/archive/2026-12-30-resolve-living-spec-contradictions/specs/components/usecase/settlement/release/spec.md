## MODIFIED Requirements

### Requirement: A Settlement that may have been paid stays Releasing

When a payout's outcome is unknown (Internal), when a payout fails after another split was paid, or when Release has not ended 12 hours after it was started, Release SHALL end with the error and leave the Settlement Releasing, so no later release pays it before an admin has checked what the payment provider did.

#### Scenario: Outcome unknown
- **WHEN** the only split's Settlement.CreatePayout fails with Internal
- **THEN** the Settlement stays Releasing and Release fails with Internal
