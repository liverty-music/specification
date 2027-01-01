# User.Create

## Purpose

Stores a new User together with its Home and returns the stored User.

## Requirements

### Requirement: Create stores the user and its home together

Create SHALL store the new User and, when a Home is supplied, that Home linked to the User, together or not at all. The returned User SHALL carry the fresh id and, when a Home was supplied, the stored Home. A User created without a Home SHALL have no home.

#### Scenario: Create with a home

- **WHEN** Create runs with a Home of country code `JP` and level 1 `JP-13`
- **THEN** the User and its Home are stored and the returned User carries that Home

#### Scenario: Create without a home

- **WHEN** Create runs without a Home
- **THEN** the User is stored with no home

#### Scenario: Storing the home fails

- **WHEN** the Home cannot be stored
- **THEN** Create fails and no User is stored

### Requirement: Create rejects a taken identity or email

Create SHALL fail with AlreadyExists and store nothing when another User already has the same provider user ID or the same email. Two emails SHALL be the same when they are equal with letter case ignored. Create SHALL store the email as given, in its own letter case.

#### Scenario: Same provider user ID

- **WHEN** a User with the same provider user ID already exists
- **THEN** Create fails with AlreadyExists and stores nothing

#### Scenario: Same email

- **WHEN** a User with a different provider user ID already has the same email
- **THEN** Create fails with AlreadyExists and stores nothing

#### Scenario: Same email in another letter case

- **WHEN** a User with a different provider user ID has the email `fan@example.com` and Create runs with `Fan@Example.com`
- **THEN** Create fails with AlreadyExists and stores nothing

#### Scenario: Letter case kept

- **WHEN** Create stores a new User with the email `Fan@Example.com`
- **THEN** the stored User's email is `Fan@Example.com`

### Requirement: A created User is announced with it

When Create stores a new User, it SHALL announce the User as created (User.Created) together with it: both are stored or neither is. The announcement SHALL carry the User with its id, provider user ID and email address, and SHALL NOT carry its full name, phone number or display name. When Create fails with AlreadyExists, it SHALL announce nothing. When the announcement cannot be recorded, Create SHALL fail with Unavailable and no User SHALL be stored.

#### Scenario: New user

- **WHEN** Create stores a User for provider user ID `abc` and email `fan@example.com`
- **THEN** the User is announced once as created, carrying its id, provider user ID `abc` and email `fan@example.com`, and none of its full name, phone number and display name

#### Scenario: Identity already registered

- **WHEN** Create fails with AlreadyExists because a User with the same provider user ID exists
- **THEN** nothing is announced

#### Scenario: Announcement cannot be recorded

- **WHEN** Create would store a new User and the announcement cannot be recorded
- **THEN** Create fails with Unavailable and no User is stored

### Requirement: Create refuses the identity of a removed User

Create SHALL fail with FailedPrecondition, storing and announcing nothing, while the provider user ID is recorded as that of a removed User (User.Delete, until User.ForgetRemovedIdentity), also when that removal completes while Create runs. The email of a removed User SHALL be free for another provider user ID.

#### Scenario: Identity of a removed User

- **WHEN** Create runs for the provider user ID of a removed User
- **THEN** Create fails with FailedPrecondition, no User is stored and nothing is announced

#### Scenario: Removal completing during Create

- **WHEN** Create runs for a User's provider user ID while that User is being removed
- **THEN** Create fails and no User with that provider user ID exists afterwards

#### Scenario: Same email with a new identity

- **WHEN** Create runs with a removed User's email and a provider user ID no removed User had
- **THEN** a new User is stored

### Requirement: A created Home names its Area

When Create stores a Home, it SHALL store the Home as the code of its first-level Area, owned by the new User. The returned User's Home SHALL carry that code as level 1, the Area's country as country code, and the Area's reference point when it has one. When the supplied Home's level 1 is not the code of a first-level Area, Create SHALL fail with InvalidArgument and store no User.

#### Scenario: Japanese prefecture

- **WHEN** Create stores a Home with country code `JP` and level 1 `JP-13`
- **THEN** the returned Home carries country code `JP`, level 1 `JP-13` and the reference point of the Area `JP-13`

#### Scenario: Area without a reference point

- **WHEN** Create stores a Home whose Area has no reference point
- **THEN** the returned Home carries its country code and level 1 and no reference point

#### Scenario: Level 1 that is no first-level Area

- **WHEN** Create runs with a Home of level 1 `FR-33`
- **THEN** Create fails with InvalidArgument and no User is stored

### Requirement: Create stores the display name it is given

When Create is given a display name, the stored and returned User SHALL carry it; when it is given none, the User SHALL have none. Create SHALL fail with InvalidArgument and store nothing when the display name breaks the User's display name rule.

#### Scenario: Create with a display name
- **WHEN** Create runs with the display name `りん`
- **THEN** the returned User has the display name `りん`

#### Scenario: Create without a display name
- **WHEN** Create runs without a display name
- **THEN** the returned User has no display name

#### Scenario: Invalid display name
- **WHEN** Create runs with a display name of 21 characters
- **THEN** Create fails with InvalidArgument and no User is stored
