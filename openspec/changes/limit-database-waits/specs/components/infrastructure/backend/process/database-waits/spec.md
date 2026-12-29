# Spec Delta

## Purpose

How long a backend process (an API server, the webhook server, the workflow worker or a job) or a migration may hold the shared database or wait for it, so that one that is stuck or gone does not block the others.

## ADDED Requirements

### Requirement: A database change that its process stopped working on is ended

When a backend process has sent the database nothing for 60 seconds in the middle of a change, the database SHALL end the change, store nothing of it and release its locks. When the process goes on with the change afterwards, that SHALL fail with Unavailable.

#### Scenario: Process stuck in the middle of a change

- **WHEN** a process locks a record and then sends the database nothing for 60 seconds
- **THEN** the lock is released, and another change of that record goes on

#### Scenario: Process goes on after the limit

- **WHEN** a process goes on with a change that the database has ended after 60 seconds
- **THEN** the call fails with Unavailable and nothing of the change is stored

### Requirement: Work for a process that is gone is stopped

When the connection of a backend process to the database closes while the database works on a statement of that process, the database SHALL stop the statement within 10 seconds.

#### Scenario: Process killed during a statement

- **WHEN** a process is killed while the database works on its statement, and its connection closes
- **THEN** the statement is stopped within 10 seconds and its locks are released

### Requirement: A call does not wait long for a lock

A database change or read that serves a call of an API or an event at the webhook server SHALL wait at most 5 seconds for each lock another change holds. After that the call SHALL fail with Unavailable and store nothing. A workflow step or a scheduled job SHALL wait until the lock is free.

#### Scenario: Record locked for longer than the limit

- **WHEN** a fan's call needs a record that another change keeps locked for 10 seconds
- **THEN** the call fails with Unavailable after 5 seconds and nothing it changed is stored

#### Scenario: Lock released in time

- **WHEN** a fan's call needs a record that another change keeps locked for 1 second
- **THEN** the call goes on after that second

#### Scenario: Workflow step waits for a lock

- **WHEN** a workflow step needs a record that another change keeps locked for 6 seconds
- **THEN** the step goes on after those 6 seconds

### Requirement: A migration does not hold up the calls behind it

A migration SHALL wait at most 5 seconds for each lock. After that it SHALL fail, change nothing in the transaction it was in, and be tried again.

#### Scenario: Table in use during a migration

- **WHEN** a migration changes a table that another change keeps locked for longer than 5 seconds
- **THEN** the migration fails, and the calls that waited behind it go on
