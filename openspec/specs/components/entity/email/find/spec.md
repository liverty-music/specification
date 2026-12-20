# components/entity/email/find Specification

## Purpose
Email.Find asks the mail service whether it has the message of an Email.

## Requirements

### Requirement: Find reports a message the mail service has
Find SHALL take an Email id and report the message id of a message carrying it, or that there is none. It SHALL fail with Unavailable when the mail service cannot be asked. The mail service reports a message for its retention period, 45 days unless the account changes it, and may report one only some seconds after accepting it.

#### Scenario: Accepted email
- **WHEN** Find runs 5 minutes after the mail service accepted a message carrying the id
- **THEN** it reports that message's id

#### Scenario: No email
- **WHEN** the mail service never accepted a message carrying the id
- **THEN** it reports none

#### Scenario: Mail service cannot be asked
- **WHEN** the mail service cannot be asked
- **THEN** Find fails with Unavailable
