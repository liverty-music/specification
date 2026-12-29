## REMOVED Requirements

### Requirement: A verification email follows every new user
**Reason**: The code is sent when the sheet that takes it opens, so it is fresh when the fan types it.
**Migration**: Replaced by "Create sends no email" and EmailVerificationUseCase.Create.

## ADDED Requirements

### Requirement: Create sends no email

Create SHALL send no email and SHALL start none. The code that confirms a new User's address is sent when the fan app asks for it (EmailVerificationUseCase.Create). When User.Create fails with Unavailable because the new User cannot be announced, Create SHALL fail with Unavailable and no User is stored.

#### Scenario: New user without an email

- **WHEN** Create stores a new User
- **THEN** no email is sent to the User's address

#### Scenario: New user cannot be announced

- **WHEN** User.Create fails with Unavailable because the new User cannot be announced
- **THEN** Create fails with Unavailable and no User is stored
