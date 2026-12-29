## REMOVED Requirements

### Requirement: A verification email follows every new user
**Reason**: The hosted login sends the code during sign-up, before there is a User.
**Migration**: Replaced by "Create sends no email" and "A sign-up confirms the address before the passkey" of the hosted login.

## ADDED Requirements

### Requirement: Create sends no email

Create SHALL send no email and SHALL start none. The address was confirmed during sign-up, before the User exists. When User.Create fails with Unavailable because the new User cannot be announced, Create SHALL fail with Unavailable and no User is stored.

#### Scenario: New user without an email

- **WHEN** Create stores a new User
- **THEN** no email is sent to the User's address

#### Scenario: New user cannot be announced

- **WHEN** User.Create fails with Unavailable because the new User cannot be announced
- **THEN** Create fails with Unavailable and no User is stored

### Requirement: A new User takes the verified state from the sign-up

Create SHALL store whether the new User's email is verified as the caller's sign-in token states it for that address. A token that does not state it SHALL count as not verified. For an existing User, Create SHALL leave the verified state as it is.

#### Scenario: Confirmed during sign-up

- **WHEN** Create stores a new User and the sign-in token says the email is verified
- **THEN** the returned User's email is verified

#### Scenario: Token does not say

- **WHEN** Create stores a new User and the sign-in token says nothing about the email being verified
- **THEN** the returned User's email is not verified

#### Scenario: Existing User

- **WHEN** Create is called for a registered identity whose User's email is not verified, with a token that says it is
- **THEN** the returned User's email is not verified
