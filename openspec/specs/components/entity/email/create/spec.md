# components/entity/email/create Specification

## Purpose
Email.Create stores an Email: the id and the kind of one email the product decided to send, before any step asks the mail service to send it.

## Requirements

### Requirement: Create stores one Email
Create SHALL take a kind, store an Email with a new id and the current time, and return it. It SHALL fail with InvalidArgument when no kind is given. A Create of a step that runs again SHALL NOT store a second Email.

#### Scenario: Stored
- **WHEN** Create runs with the kind order confirmation
- **THEN** one Email of that kind is stored and returned

#### Scenario: No kind
- **WHEN** Create runs without a kind
- **THEN** it fails with InvalidArgument and nothing is stored

#### Scenario: Stopped after the insert
- **WHEN** the process stops right after the Email was stored and runs the step again
- **THEN** one Email exists
