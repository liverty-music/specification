## ADDED Requirements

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

## MODIFIED Requirements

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
