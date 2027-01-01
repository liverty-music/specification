# Spec Delta

## ADDED Requirements

### Requirement: A call waits at most 3 seconds for a database connection

When all database connections of an API server or the webhook server are in use, a call or event SHALL wait at most 3 seconds for one. A call then SHALL fail with Unavailable, and an event SHALL be answered with 500 Internal Server Error, so that work the server cannot do does not hold back what it can. The limit covers only the wait: a query that has its connection keeps the time of its call.

#### Scenario: No connection becomes free

- **WHEN** a call needs the database while every connection stays in use for more than 3 seconds
- **THEN** the call fails with Unavailable after 3 seconds

#### Scenario: Event finds no free connection

- **WHEN** an event needs the database while every connection of the webhook server stays in use for more than 3 seconds
- **THEN** the webhook server answers it with 500 Internal Server Error after 3 seconds

#### Scenario: A connection becomes free in time

- **WHEN** a connection becomes free 1 second after a call began to wait for it
- **THEN** the call uses it and is answered

#### Scenario: Slow query

- **WHEN** a call gets a connection at once and its query takes 5 seconds
- **THEN** the call is answered

#### Scenario: Waiting for a workflow that is running

- **WHEN** a fan's account deletion has started its workflow and no connection becomes free to read the workflow's result
- **THEN** the call succeeds when its 5 seconds of waiting for the workflow are over, as for a workflow that is still running

### Requirement: Work that nobody waits for waits for a connection without that limit

The workflow worker and the scheduled jobs SHALL wait for a database connection without the 3-second limit, because nobody waits for their answer. So SHALL work of an API server that has to finish although its caller may be gone: sending a passkey recovery link after its call was answered, and turning off the identities of an Organizer that was deactivated while it was provisioned. Such work SHALL end after 30 seconds at the latest.

#### Scenario: Work that has to finish

- **WHEN** work that has to finish although its caller may be gone needs the database while every connection stays in use for more than 3 seconds
- **THEN** it goes on waiting and is done when a connection is free, within 30 seconds of its start

#### Scenario: A job finds every connection in use

- **WHEN** a scheduled job needs the database while every connection stays in use for more than 3 seconds
- **THEN** it goes on waiting and uses the first connection that becomes free

### Requirement: A call whose caller's time ends is answered as DeadlineExceeded

A caller MAY give a call less time than the server does. When that time ends while the server waits for a database query, or for a database connection that other calls hold, the server SHALL answer the call with DeadlineExceeded, unless the spec of the usecase names another code for the step that was waiting.

#### Scenario: The caller's time ends during a query

- **WHEN** a caller gives a call 1 second and the query it needs takes longer
- **THEN** the call fails with DeadlineExceeded

#### Scenario: The caller's time ends while waiting for a connection

- **WHEN** a caller gives a call 1 second and every connection stays in use for longer than that
- **THEN** the call fails with DeadlineExceeded

### Requirement: A read that calls share gets the time of a call

A read that several calls share SHALL be given the time an API gives a call, 30 seconds from when the read starts, however long the calls waiting for it have left. When that time ends, those still waiting SHALL fail with Unavailable. An unexpected fault inside the read SHALL fail them with Internal and leave the server serving.

#### Scenario: Shared read over the limit

- **WHEN** a read that two calls wait for is still running 30 seconds after it started
- **THEN** both calls fail with Unavailable

#### Scenario: Fault inside a shared read

- **WHEN** a read that calls share stops with a panic
- **THEN** those calls fail with Internal and the server goes on answering other calls
- **AND** the fault is logged
