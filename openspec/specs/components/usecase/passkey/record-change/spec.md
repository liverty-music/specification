# components/usecase/passkey/record-change Specification

## Purpose
PasskeyUseCase.RecordChange keeps the platform's Passkey records in step with the passkeys added to and removed from fans' identities, so passkey management can show each passkey's provider and registration date.

## Requirements

### Requirement: Each passkey change is recorded

RecordChange SHALL run when the passkey-events webhook starts it for an accepted passkey notice, carrying the identity's provider user ID, the provider passkey id, the kind of change (added or removed), the name and the AAGUID for an added passkey and the time of the change. When storing or removing fails with Unavailable, the step SHALL be tried again.

#### Scenario: Store unavailable

- **WHEN** Passkey.Create fails with Unavailable
- **THEN** the step is tried again and the Passkey is stored once the store answers

### Requirement: A repeated passkey notice starts nothing new

The business key of a RecordChange run SHALL be the provider passkey id and the kind of change, so a notice the identity provider repeats starts nothing new. Passkey.Create and Passkey.Delete announce the change they make; RecordChange itself SHALL announce nothing.

#### Scenario: Change announced twice

- **WHEN** the same added change is handled twice
- **THEN** one Passkey is stored and one added Passkey is announced

### Requirement: An added passkey is stored for its User

For an added passkey RecordChange SHALL read the User with User.GetByProviderUserID and store the Passkey with Passkey.Create with the name of the added passkey, using the time of the change as its create time and the all-zero AAGUID when none was given. When Passkey.Create fails with NotFound because the User was deleted after it was read, RecordChange SHALL finish without recording.

#### Scenario: Passkey added

- **WHEN** a passkey named `Google Pixel 9, Android, Chrome` is added for a fan's identity with an AAGUID of `Google Password Manager`
- **THEN** a Passkey with that provider passkey id, name, AAGUID and the change's time is stored for the fan

### Requirement: A removed passkey is removed after its addition has ended

For a removed passkey RecordChange SHALL first wait until the run for the same provider passkey id's added change, when one exists, has ended, and then remove the record with Passkey.Delete, so a passkey removed while its addition still waits for the User is not stored afterwards.

#### Scenario: Passkey removed

- **WHEN** a passkey is removed from a fan's identity
- **THEN** its Passkey is no longer stored

### Requirement: A passkey added during sign-up is recorded once the account exists

A passkey is registered at sign-up before the fan's User exists. When no User has the provider user ID of an added passkey, RecordChange SHALL wait and look for the User again, every 30 seconds, also across a stop of the process, and SHALL finish without recording once 10 minutes have passed since it first ran for the change.

#### Scenario: Account created after the passkey

- **WHEN** an added change is handled before the fan's User exists, and the User is created 5 seconds later
- **THEN** the Passkey is stored when RecordChange looks again

#### Scenario: Identity that never becomes an account

- **WHEN** no User has the provider user ID 10 minutes after RecordChange first ran for the change
- **THEN** RecordChange finishes without storing anything

#### Scenario: Removed while its addition waits

- **WHEN** a passkey is added at sign-up, removed 2 minutes later, and the fan's User is created 3 minutes after the addition
- **THEN** the removed run waits until the added run has stored the Passkey, then removes it, and no Passkey remains
