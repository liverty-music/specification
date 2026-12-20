# UserUseCase.Create

## Purpose

Registers the signed-in person as a User, or returns their existing User when their identity is already registered, capturing their preferred language, and optionally their home area, at sign-up.

## Requirements

### Requirement: Input is checked before anything is stored

Create SHALL take a new User's provider user ID, email, name and preferred language and, optionally, a Home. It SHALL fail with InvalidArgument and store nothing when the Home is invalid or when the preferred language is missing or not valid, in the terms of the User entity.

#### Scenario: Invalid home

- **WHEN** Create is called with a Home whose level 1 `US-CA` does not belong to country code `JP`
- **THEN** it fails with InvalidArgument and no User is stored

#### Scenario: Malformed preferred language

- **WHEN** Create is called with preferred language `JA`
- **THEN** it fails with InvalidArgument and no User is stored

#### Scenario: Missing preferred language

- **WHEN** Create is called without a preferred language
- **THEN** it fails with InvalidArgument and no User is stored

### Requirement: A registered identity gets its existing user back

When User.Create fails with AlreadyExists, Create SHALL look the identity up with User.GetByProviderUserID. When a User is found, Create SHALL return that User unchanged: its email, name, home and preferred language are not overwritten by the new values. When no User has the provider user ID, the email belongs to another identity and Create SHALL fail with AlreadyExists. When the lookup fails for any other reason, Create SHALL fail with the lookup's error.

#### Scenario: Same identity again

- **WHEN** Create is called for an provider user ID that is already registered, with preferred language `en`, and the stored User's preferred language is `ja`
- **THEN** it returns the stored User, whose preferred language stays `ja`

#### Scenario: Email used by another identity

- **WHEN** Create is called with an email that a User with a different provider user ID already has
- **THEN** it fails with AlreadyExists

#### Scenario: Lookup after the conflict fails

- **WHEN** User.Create fails with AlreadyExists and the following User.GetByProviderUserID fails with Unavailable
- **THEN** Create fails with Unavailable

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

### Requirement: A new identity is registered with its language

When no User exists for the provider user ID or the email, Create SHALL call User.Create with the given values and return the stored User, with its preferred language and with its Home when one was given. When User.Create fails with FailedPrecondition, because the identity belongs to a removed User, Create SHALL fail with FailedPrecondition and no User is stored.

#### Scenario: New user with home and language

- **WHEN** Create is called for an unregistered identity with a Home `JP-13` and preferred language `ja`
- **THEN** it returns a new User carrying that Home and preferred language `ja`

#### Scenario: New user without a home

- **WHEN** Create is called for an unregistered identity with no Home and preferred language `en`
- **THEN** it returns a new User with no home and preferred language `en`

#### Scenario: Identity of a removed User

- **WHEN** Create is called for the identity of a removed User
- **THEN** it fails with FailedPrecondition and no User is stored
