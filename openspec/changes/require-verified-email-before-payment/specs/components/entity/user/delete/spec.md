## REMOVED Requirements

### Requirement: Delete removes the user and what it owns
**Reason**: One requirement held three behaviors and is over the length limit.
**Migration**: Split into the three requirements below. Every scenario keeps its name, so the tests keep their annotations; the EmailVerification is new.

## ADDED Requirements

### Requirement: Delete removes the User and what belongs only to it

Delete SHALL remove the User with the given id, including its full name, phone number and Home, together with its follows, ticket journeys, push subscriptions, notifications, ticket sale reminder records, IdentityVerification records and EmailVerification. The User's orders, tickets and lottery entries SHALL remain.

#### Scenario: Existing user

- **WHEN** Delete runs for a stored User who follows an artist
- **THEN** the User and that follow no longer exist

#### Scenario: Purchases outlive the user

- **WHEN** Delete runs for a User who holds a ticket
- **THEN** the ticket and its order remain

#### Scenario: Reminder records go with the user

- **WHEN** Delete runs for a User who was sent a ticket sale reminder
- **THEN** that reminder record no longer exists

#### Scenario: Home goes with the user

- **WHEN** Delete runs for a User whose Home is `JP-40`, and another User's Home is also `JP-40`
- **THEN** no Home of the deleted User remains, and the other User's Home is still `JP-40`

#### Scenario: Code asked for before the removal

- **WHEN** Delete runs for a User who has an EmailVerification
- **THEN** that EmailVerification no longer exists

### Requirement: Delete records the removed identity

Delete SHALL record the User's provider user ID as removed together with the removal: both happen or neither does, and User.Create refuses that provider user ID until User.ForgetRemovedIdentity removes the record.

#### Scenario: Identity recorded as removed

- **WHEN** Delete runs for a User with provider user ID `abc`
- **THEN** a later User.Create for provider user ID `abc` fails with FailedPrecondition

### Requirement: Delete fails without a User or a store

Delete SHALL fail with NotFound when no User has that id, and with InvalidArgument when the id is empty. It SHALL fail with Unavailable, removing nothing or leaving the removal complete, when the store cannot be reached.

#### Scenario: Unknown id

- **WHEN** no User has the given id
- **THEN** Delete fails with NotFound

#### Scenario: Empty id

- **WHEN** the id is empty
- **THEN** Delete fails with InvalidArgument

#### Scenario: Store unreachable

- **WHEN** the store cannot be reached
- **THEN** Delete fails with Unavailable
