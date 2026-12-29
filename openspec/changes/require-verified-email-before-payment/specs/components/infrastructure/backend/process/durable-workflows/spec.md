## MODIFIED Requirements

### Requirement: Every workflow ends by a deadline
Every workflow SHALL have a deadline. Taking a run up again SHALL NOT depend on the time it happens: a run taken up after the deadline of something it started SHALL continue with what it recorded.

#### Scenario: A failure that never passes
- **WHEN** a step of an email workflow, other than the one for an EmailVerification, still fails with Unavailable 24 hours after the workflow started
- **THEN** the workflow stops and is reported for an admin

#### Scenario: Replayed after a deadline
- **WHEN** a workflow that started another workflow with a deadline is taken up again after that deadline
- **THEN** it continues with its next step

#### Scenario: Email of an EmailVerification
- **WHEN** a step of the workflow that emails an EmailVerification still fails with Unavailable when the EmailVerification is 1 hour old
- **THEN** the workflow stops and is reported for an admin

## ADDED Requirements

### Requirement: The fan API starts only with the key of the codes

Outside local development, the fan API SHALL NOT start without the secret key the codes of an EmailVerification follow from, because it could check no code.

#### Scenario: Key missing in the fan API

- **WHEN** the fan API starts in production without that key
- **THEN** it fails to start and names the missing setting
