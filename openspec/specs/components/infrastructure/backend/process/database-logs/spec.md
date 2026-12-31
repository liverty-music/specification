# components/infrastructure/backend/process/database-logs Specification

## Purpose

Keeps stored data, such as a fan's email address, out of the log that the database itself writes, where it would stay after the fan deletes the account.

## Requirements

### Requirement: The database's log holds no stored values

The log entry the production database writes for a slow statement, or for a change it refuses because of a rule on the stored data, SHALL hold the text of the statement, and SHALL NOT hold the values given to it or the values of a stored record.

#### Scenario: Slow statement

- **WHEN** a statement that searches a fan by email address takes longer than 1 second
- **THEN** the database's log has the statement and its duration, and not the address

#### Scenario: Change refused as a duplicate

- **WHEN** a second account is created with the email address of an existing one, and the database refuses it
- **THEN** the database's log names the rule that was broken, and not the address
