## ADDED Requirements

### Requirement: A User's email is verified only by a code sent to it

A new User's email SHALL be verified when the person typed the code emailed to that address during sign-up, and SHALL NOT be verified otherwise. An email that is not verified SHALL become verified only when the User confirms it with the code of an EmailVerification (EmailVerification.Confirm). A verified email SHALL stay verified until the User's email changes.

#### Scenario: New User

- **WHEN** a User is created for a person who typed the code during sign-up
- **THEN** its email is verified

#### Scenario: New User without the code

- **WHEN** a User is created for an identity whose address nobody confirmed
- **THEN** its email is not verified

#### Scenario: Address verified at the identity provider later

- **WHEN** a User's email is not verified and the identity provider reports the address as verified after the User was created
- **THEN** the User's email is still not verified
