## MODIFIED Requirements

### Requirement: A Settlement that may have been paid stays Releasing

When a payout's outcome is unknown (Internal), when a payout fails after another split was paid, or when a call still fails with Unavailable 12 hours after Release started, Release SHALL end with the error and leave the Settlement Releasing, so no later release pays it before an admin has checked what the payment provider did.

#### Scenario: Outcome unknown
- **WHEN** the only split's Settlement.CreatePayout fails with Internal
- **THEN** the Settlement stays Releasing and Release fails with Internal
