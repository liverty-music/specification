# components/usecase/identity-verification/create Specification

## Purpose
IdentityVerificationUseCase.Create finishes a fan's 本人確認 (identity check) session at the verification provider and records the result as the fan's Active IdentityVerification.

## Requirements

### Requirement: A renewal replaces the earlier verification in one change

When the person already has an Active IdentityVerification of the same fan, Create SHALL set the earlier one to NeedsReverification and store the new one as Active, together or not at all, and one after the other with every other change of the fan's IdentityVerifications. A fan who was verified SHALL never be left without an Active IdentityVerification by a renewal that fails.

#### Scenario: Storing the new one fails
- **WHEN** a verified fan verifies again and storing the new IdentityVerification fails
- **THEN** Create fails and the earlier IdentityVerification is still Active

#### Scenario: Two renewals at the same moment
- **WHEN** a verified fan finishes two verification sessions at the same moment
- **THEN** exactly one IdentityVerification of the fan is Active
