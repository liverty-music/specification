# components/infrastructure/backend/process/trace-propagation Specification

## Purpose
How a unit of work keeps one trace while it passes through backend processes: an API request, a scheduled job and the receivers of the events that the work announces all record their part under the same trace, so one discovery, delivery or order can be followed from start to end in the traces and the logs.

## Requirements

### Requirement: A scheduled job records its work in traces

A scheduled job SHALL record each run as a trace. A job that processes artists one at a time and calls an external search for each SHALL record each artist as its own trace, linked to the trace of the run. Every log line the job writes while it handles an artist SHALL carry that artist's trace id, and every event it publishes for the artist SHALL carry that trace.

#### Scenario: One trace per artist

- **WHEN** the concert discovery job searches 3 followed artists in one run
- **THEN** 3 artist traces are recorded, each linked to the run's trace, and the log lines of each search carry that artist's trace id

#### Scenario: Job that publishes events

- **WHEN** the ticket sale reminder job publishes a reminder event
- **THEN** the event carries the trace of the job run, and the workflow that delivers the reminder records its handling in that trace

### Requirement: Work outside a unit of work records no trace

A unit of work is an API request, the handling of an event, a job run or a workflow run. A backend process SHALL record a database query or an outgoing call in a trace only when it makes the query or call while it handles a unit of work. A query or call made outside any unit of work, such as a periodic check that runs in the background of a process or a refresh of the database connection's credentials, SHALL record no trace.

#### Scenario: Database credential refresh

- **WHEN** a backend process refreshes the credentials of its database connection
- **THEN** no trace is recorded for the refresh

#### Scenario: Same query inside a request

- **WHEN** a fan's API request runs a database query
- **THEN** the query is recorded in the request's trace, as a child of the request

### Requirement: Every log line outside a unit of work carries a trace id

Every log line written outside a unit of work SHALL still carry a trace id.

#### Scenario: Background check that finds nothing

- **WHEN** a periodic check in the background of the fan API queries the database every minute and finds nothing to do
- **THEN** no trace is recorded for the check, and its log lines carry a trace id

### Requirement: A scheduled workflow records only the work it starts

A workflow that runs on a schedule to look for due work SHALL record no trace for a run that finds nothing. Each workflow such a run starts SHALL be recorded as its own trace, not as part of the scheduled run, and the work that the started workflow triggers SHALL continue that trace.

#### Scenario: Scheduled run that finds no due sale

- **WHEN** the scheduled check for Lottery sales due a draw runs and finds none
- **THEN** no trace is recorded for the run, and its log lines carry a trace id

#### Scenario: Scheduled run that finds a due sale

- **WHEN** the scheduled check finds one Lottery sale due a draw and starts its draw
- **THEN** the draw is recorded as a new trace, and the issuance and card authorization releases started for its entries are recorded in that trace

### Requirement: An announcement carries the trace of the work that made it

When a backend process announces an event while it handles a unit of work, the announcement SHALL carry that work's trace context. Each receiver of the announcement SHALL record its handling as part of the same trace, as a child of the announcing step. This SHALL hold for every receiver and through every hop: an event that a receiver announces while it handles another carries the same trace again.

#### Scenario: Receiver continues the announcer's trace

- **WHEN** a concert search stores new concerts and the receiver that notifies the followers handles their announcement
- **THEN** the receiver's handling is recorded in the same trace as the search, and its log lines carry the search's trace id

#### Scenario: Two hops

- **WHEN** a receiver announces a second event while it handles the first, and another receiver handles the second
- **THEN** all three steps are recorded in one trace

#### Scenario: Event without trace context

- **WHEN** a receiver handles an announcement that carries no trace context
- **THEN** the receiver handles it as usual and records it in a new trace

#### Scenario: Redelivered event

- **WHEN** a receiver's handling of an announcement fails for the moment and is tried again
- **THEN** the new attempt is recorded in the trace the announcement carries

### Requirement: Recorded traces reach the tracing service

A trace that a backend process records SHALL be readable in the tracing service of the environment the process runs in within 1 minute after the unit of work ends. Every span SHALL reach that service with the identifier of the environment's cloud project, because the service refuses a span without it.

#### Scenario: Trace of an API request

- **WHEN** a fan's API request is recorded in a trace and the request ends
- **THEN** the trace is readable in the tracing service of the same environment within 1 minute, and its spans name that environment's cloud project

### Requirement: A trace names the release that recorded it

Every backend process SHALL state the version of the release it runs in the traces it records. While the owner holds a release of the fan API, the fan API of the preview address SHALL state the held release and the fan API that fans use SHALL go on stating its own, so that a failed request of the held release is not counted under the release fans use.

#### Scenario: Held fan API

- **WHEN** fans use release 1.212.0 of the fan API and the owner holds 1.213.0
- **THEN** the traces of the preview address's fan API state 1.213.0, and those of the fan API that fans use state 1.212.0

#### Scenario: Job of a release

- **WHEN** a scheduled job of release 1.212.0 runs
- **THEN** the trace of the run states 1.212.0
