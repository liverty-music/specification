# components/usecase/identity-verification/recheck Specification

## Purpose
IdentityVerificationUseCase.Recheck asks the verification provider whether the certificate behind a fan's IdentityVerification is still valid, and marks the IdentityVerification as needing a new verification when it is not.

## Requirements

### Requirement: Recheck marks only the verification it asked about

Recheck SHALL mark an IdentityVerification as needing a new verification only while it is still the fan's current one. When the fan verified again while the provider answered, Recheck SHALL change nothing and return the current IdentityVerification.

#### Scenario: Renewed during the check
- **WHEN** the provider answers that the certificate of a fan's earlier IdentityVerification was revoked, and the fan has verified with a new certificate meanwhile
- **THEN** the earlier one stays NeedsReverification, as the renewal left it, the new one stays Active, and Recheck returns the new one
