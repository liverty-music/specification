# components/entity/email-verification/create Specification

## Purpose

Stores a User's new EmailVerification in place of the earlier one, so only the latest code works.

## Requirements

### Requirement: Create replaces the User's EmailVerification

Create SHALL store an EmailVerification for the given User and email with a fresh id, 0 attempts and the current time, and return it. An earlier EmailVerification of the User SHALL be gone: both happen or neither does. It SHALL fail with NotFound when no User has the id.

#### Scenario: First one

- **WHEN** Create runs for a User without an EmailVerification
- **THEN** the User has one with 0 attempts

#### Scenario: Asked again

- **WHEN** Create runs for a User who has an EmailVerification
- **THEN** the User has only the new one, with another id

#### Scenario: Unknown User

- **WHEN** no User has the id
- **THEN** Create fails with NotFound and stores nothing
