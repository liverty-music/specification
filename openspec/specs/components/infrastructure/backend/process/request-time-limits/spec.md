# components/infrastructure/backend/process/request-time-limits Specification

## Purpose

How long the servers that the backend runs behind the load balancer wait for a request, work on it and keep a connection. The servers are the fan, admin, organizer and reception APIs and the webhook server, which receives Stripe's webhook events. The load balancer has time limits of its own; where a server's limit does not fit them, the caller receives a gateway error (502, 503 or 504) that says nothing about the call.

## Requirements

### Requirement: Every call gets 30 seconds

Every call to any service of the fan, admin, organizer and reception APIs SHALL be given up after 30 seconds, counted from when the API starts to receive it. A call that is given up while the API works on it SHALL fail with Unavailable, and the caller receives no partial result. A call given up while its body is still arriving is covered by "A request body that arrives slowly is waited for".

#### Scenario: Concert call over the limit

- **WHEN** a concert call is still running after 30 seconds
- **THEN** the caller receives Unavailable

#### Scenario: Other call over the limit

- **WHEN** a follow call is still running after 30 seconds
- **THEN** the caller receives Unavailable

### Requirement: The API gives up before the load balancer does

The load balancer SHALL wait 60 seconds for the answer of the fan, admin, organizer and reception APIs, which is longer than the API's own limit of 30 seconds, so that the caller of a call over the limit receives the API's answer and not a gateway error.

#### Scenario: Slow call in the admin console

- **WHEN** a call from the admin console is still running after 30 seconds
- **THEN** the admin console receives Unavailable from the API, not a gateway error from the load balancer

### Requirement: A request body that arrives slowly is waited for

An API SHALL wait up to 30 seconds for the whole body of a call, and the webhook server up to 5 seconds for the body of an event. A slow body alone SHALL NOT make a request fail within that time. When the body has not arrived by then, the server SHALL stop waiting: a call fails with Unavailable or DeadlineExceeded, and an event is answered with an error.

#### Scenario: Body slower than one second

- **WHEN** the second half of a call's body arrives 1.5 seconds after the first, as on a weak mobile network
- **THEN** the caller receives the answer of the call

#### Scenario: Body that never finishes

- **WHEN** the rest of a call's body does not arrive within the limit
- **THEN** the call fails with Unavailable or DeadlineExceeded, and the API stops waiting for the body

#### Scenario: Event whose body never finishes

- **WHEN** the rest of a webhook event's body does not arrive within 5 seconds
- **THEN** the webhook server answers with an error and does not process the event

### Requirement: Idle connections outlive the load balancer's

The load balancer keeps an idle connection to a server for 600 seconds and may send the next request on it at any moment until then. Each API and the webhook server SHALL keep an idle connection for more than 600 seconds, so that the load balancer is always the one that closes it.

#### Scenario: Request on a connection that was idle

- **WHEN** the load balancer sends a request on a connection to an API or to the webhook server that has been idle for 600 seconds
- **THEN** the connection is still open and the request is answered

### Requirement: A stopping server finishes its calls

When an instance of an API or of the webhook server stops, the load balancer SHALL let the calls it has already sent there finish for up to 60 seconds, and the instance SHALL keep running for at least that long.

#### Scenario: Release during a call

- **WHEN** a release replaces an instance while it works on a call or on a webhook event
- **THEN** the caller receives the answer of that call or event

### Requirement: The load balancer records every request to a backend server

The load balancer SHALL write a log entry for every request to an API or to the webhook server, with its time, address, status and duration and with the reason when the load balancer ended it. Without the entry, nobody can tell whether the server or the load balancer ended a failed request.

#### Scenario: Failed call from the organizer console

- **WHEN** a call from the organizer console ends in a gateway error
- **THEN** the load balancer's log has an entry for that call with its status and the reason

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
