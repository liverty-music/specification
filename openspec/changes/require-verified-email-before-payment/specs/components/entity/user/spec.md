## ADDED Requirements

### Requirement: A User's email is verified only by its code

A new User's email SHALL NOT be verified. It SHALL become verified only when the User confirms it with the code of an EmailVerification (EmailVerification.Confirm), and SHALL stay verified until the User's email changes. What the identity provider says about the address SHALL NOT count.

#### Scenario: New User

- **WHEN** a User is created
- **THEN** its email is not verified

#### Scenario: Address verified at the identity provider only

- **WHEN** the identity provider reports the address as verified and the User never confirmed a code
- **THEN** the User's email is not verified
