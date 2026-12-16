# Spec Delta

## Purpose

Asks the mail service whether it has the email of a delivery key.

## ADDED Requirements

### Requirement: Find reports an email the mail service has
Find SHALL take a key and report the message id of an email carrying it, or that there is none. It SHALL fail with Unavailable when the mail service cannot be asked. The mail service reports an email for 45 days, and may report one only some seconds after accepting it.

#### Scenario: Accepted email
- **WHEN** Find runs 5 minutes after the mail service accepted an email carrying the key
- **THEN** it reports that email's message id

#### Scenario: No email
- **WHEN** the mail service never accepted an email carrying the key
- **THEN** it reports none

#### Scenario: Mail service cannot be asked
- **WHEN** the mail service cannot be asked
- **THEN** Find fails with Unavailable
