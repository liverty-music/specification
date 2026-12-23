## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: A scheduled job records its work in traces

A scheduled job SHALL record each run as a trace. A job that processes artists one at a time and calls an external search for each SHALL record each artist as its own trace, linked to the trace of the run. Every log line the job writes while it handles an artist SHALL carry that artist's trace id, and every event it publishes for the artist SHALL carry that trace.

#### Scenario: One trace per artist

- **WHEN** the concert discovery job searches 3 followed artists in one run
- **THEN** 3 artist traces are recorded, each linked to the run's trace, and the log lines of each search carry that artist's trace id

#### Scenario: Job that publishes events

- **WHEN** the ticket sale reminder job publishes a reminder event
- **THEN** the event carries the trace of the job run, and the workflow that delivers the reminder records its handling in that trace

## REMOVED Requirements

### Requirement: An event carries the trace of the work that published it

**Reason**: No message broker stands between the announcing process and the receivers.

**Migration**: replaced by "An announcement carries the trace of the work that made it".
