# components/infrastructure/backend/process/database-waits Specification

## Purpose

How long a backend process (an API server, the webhook server, the workflow worker or a job) or a migration may hold the shared database or wait for it, so that one that is stuck or gone does not block the others.

## Requirements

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

A migration that runs in a transaction SHALL wait at most 5 seconds for each lock. After that it SHALL fail, change nothing, and be tried again.

#### Scenario: Table in use during a migration

- **WHEN** a migration changes a table that another change keeps locked for longer than 5 seconds
- **THEN** the migration fails, and the calls that waited behind it go on

### Requirement: An index built beside running calls is complete

A migration that builds or drops an index while calls go on changing the table SHALL wait without a limit for the changes that are open, because no call waits behind it. When a build was interrupted and left an index that the database cannot use, the next try SHALL fail, name that index, and keep the index it was to replace.

#### Scenario: Index built while a change is open

- **WHEN** a migration builds an index in this way on a table that another change has held open for 6 seconds
- **THEN** the migration goes on after those 6 seconds and the index is complete

#### Scenario: Index build that was interrupted

- **WHEN** the build of an index that replaces another one was interrupted, and the migration is tried again
- **THEN** the migration fails and names the index, and the index it was to replace is still there

### Requirement: No database change stays open during a call to an external system

A backend process SHALL NOT keep a database change or a lock open while it waits for an external system, such as the payment provider or the identity provider. Work that must not overlap for one record SHALL be put in order in another way.

#### Scenario: Slow payment provider

- **WHEN** the payment provider takes 20 seconds to answer and 30 fans subscribe to Hall at the same time
- **THEN** the other fans' calls are served, and no call fails for lack of a database connection

#### Scenario: One fan repeats a call

- **WHEN** one fan sends Subscribe 20 times at the same time
- **THEN** the other fans' calls are served meanwhile

#### Scenario: Two changes of one fan

- **WHEN** a fan's email changes while the fan's Subscribe waits for the payment provider
- **THEN** the payment provider's customer record ends with the new email
