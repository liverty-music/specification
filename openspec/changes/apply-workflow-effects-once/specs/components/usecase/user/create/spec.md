# Spec Delta

## MODIFIED Requirements

### Requirement: A verification email follows every new user

User.Create announces each new User it stores (components/entity/user/create); Create itself SHALL announce nothing. Each announced new User SHALL cause User.SendVerification to run for that User's provider user ID; when Create returns an existing User, nothing is announced or sent. The send SHALL go through EmailUseCase.Send, so the User gets one verification email. SendVerification SHALL be given to Send with a limit of 4 sends and no other retry; when Send fails, the send is given up, which is reported for an admin. The User stays created. When User.Create fails with Unavailable because the new User cannot be announced, Create SHALL fail with Unavailable and no User is stored. When email verification is not configured, the announcement is accepted and no email is sent.

#### Scenario: New user

- **WHEN** Create stores a new User
- **THEN** a verification email is sent to the User's address

#### Scenario: User already existed

- **WHEN** Create returns an already registered User
- **THEN** no verification email is sent

#### Scenario: Sending keeps failing

- **WHEN** none of the 4 sends of EmailUseCase.Send is accepted or reported and it fails with Unavailable
- **THEN** the send is given up and the User stays created

#### Scenario: Announcing fails

- **WHEN** User.Create fails with Unavailable because the new User cannot be announced
- **THEN** Create fails with Unavailable, no User is stored and no verification email is sent

#### Scenario: Verification not configured

- **WHEN** a new User is announced while email verification is not configured
- **THEN** no email is sent and the User stays created

#### Scenario: A send with an unknown outcome
- **WHEN** the first try times out before the mail service accepted the email
- **THEN** a later try sends it, at least 1 minute after the first
