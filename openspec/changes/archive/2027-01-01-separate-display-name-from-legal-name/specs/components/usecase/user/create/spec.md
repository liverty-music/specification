## MODIFIED Requirements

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
