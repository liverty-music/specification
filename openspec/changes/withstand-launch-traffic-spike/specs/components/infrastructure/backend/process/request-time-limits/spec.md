# Spec Delta

## ADDED Requirements

### Requirement: A call waits at most 3 seconds for a database connection

When all database connections of an API server are in use, a call SHALL wait at most 3 seconds for one and then fail with Unavailable, so that calls the server cannot answer do not hold back those it can. The limit covers only the wait: a query that has its connection keeps the time of its call. The workflow worker and the scheduled jobs wait without this limit, because nobody waits for their answer.

#### Scenario: No connection becomes free

- **WHEN** a call needs the database while every connection stays in use for more than 3 seconds
- **THEN** the call fails with Unavailable after 3 seconds

#### Scenario: A connection becomes free in time

- **WHEN** a connection becomes free 1 second after a call began to wait for it
- **THEN** the call uses it and is answered

#### Scenario: Slow query

- **WHEN** a call gets a connection at once and its query takes 5 seconds
- **THEN** the call is answered

#### Scenario: Waiting for a workflow that is running

- **WHEN** a fan's account deletion has started its workflow and no connection becomes free to read the workflow's result
- **THEN** the call ends when its own wait for the workflow is over, as for a workflow that is still running, and does not fail with Unavailable
