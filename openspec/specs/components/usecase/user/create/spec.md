# UserUseCase.Create

## Purpose

Registers the signed-in person as a User, or returns their existing User when their identity is already registered, capturing their preferred language, and optionally their home area, at sign-up.

## Requirements

### Requirement: Input is checked before anything is stored

Create SHALL take a new User's provider user ID, email and preferred language and, optionally, a Home and a display name. It SHALL fail with InvalidArgument and store nothing when the Home or the display name is invalid or when the preferred language is missing or not valid, in the terms of the User entity.

#### Scenario: Invalid home

- **WHEN** Create is called with a Home whose level 1 `US-CA` does not belong to country code `JP`
- **THEN** it fails with InvalidArgument and no User is stored

#### Scenario: Malformed preferred language

- **WHEN** Create is called with preferred language `JA`
- **THEN** it fails with InvalidArgument and no User is stored

#### Scenario: Missing preferred language

- **WHEN** Create is called without a preferred language
- **THEN** it fails with InvalidArgument and no User is stored

#### Scenario: Invalid display name

- **WHEN** Create is called with a display name of 21 characters
- **THEN** it fails with InvalidArgument and no User is stored

### Requirement: A registered identity gets its existing user back

When User.Create fails with AlreadyExists, Create SHALL look the identity up with User.GetByProviderUserID. When a User is found, Create SHALL return that User unchanged: its email, display name, home and preferred language are not overwritten by the new values, nor filled in when absent. When no User has the provider user ID, the email belongs to another identity and Create SHALL fail with AlreadyExists. When the lookup fails for any other reason, Create SHALL fail with the lookup's error.

#### Scenario: Same identity again

- **WHEN** Create is called for an provider user ID that is already registered, with preferred language `en`, and the stored User's preferred language is `ja`
- **THEN** it returns the stored User, whose preferred language stays `ja`

#### Scenario: Email used by another identity

- **WHEN** Create is called with an email that a User with a different provider user ID already has
- **THEN** it fails with AlreadyExists

#### Scenario: Lookup after the conflict fails

- **WHEN** User.Create fails with AlreadyExists and the following User.GetByProviderUserID fails with Unavailable
- **THEN** Create fails with Unavailable

#### Scenario: Display name given for an existing User

- **WHEN** Create is called with the display name `りん` for an identity whose User has none
- **THEN** it returns the stored User without a display name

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

### Requirement: Create sends no email

Create SHALL send no email and SHALL start none. The address was confirmed during sign-up, before the User exists. When User.Create fails with Unavailable because the new User cannot be announced, Create SHALL fail with Unavailable and no User is stored.

#### Scenario: New user without an email

- **WHEN** Create stores a new User
- **THEN** no email is sent to the User's address

#### Scenario: New user cannot be announced

- **WHEN** User.Create fails with Unavailable because the new User cannot be announced
- **THEN** Create fails with Unavailable and no User is stored

### Requirement: A new User takes the verified state it is given

Create SHALL also take whether the email was verified during the sign-up, and SHALL store it with a new User. For an existing User, Create SHALL leave the verified state as it is.

#### Scenario: Confirmed during sign-up

- **WHEN** Create stores a new User whose email is given as verified
- **THEN** the returned User's email is verified

#### Scenario: Not confirmed during sign-up

- **WHEN** Create stores a new User whose email is given as not verified
- **THEN** the returned User's email is not verified

#### Scenario: Existing User

- **WHEN** Create is called for a registered identity whose User's email is not verified, with the email given as verified
- **THEN** the returned User's email is not verified
