# components/infrastructure/backend/process/structured-logging Specification

## Purpose
The format of every log line a deployed backend process emits. The log collector should record each line at its true severity, so that error alerts see every failure, including failures while the process starts.

## Requirements

### Requirement: Every log line carries its severity

Every log line a deployed backend process writes SHALL be one single-line JSON object, which the log collector records at the line's own severity. This SHALL hold from the first line the process writes until it exits, including lines written before the process is ready and the line that reports why it exits.

#### Scenario: Startup message

- **WHEN** a backend process starts
- **THEN** its start-up message is recorded at INFO

#### Scenario: Process gives up at startup

- **WHEN** a backend process exits because a dependency stayed unreachable beyond its startup wait
- **THEN** the reason is recorded at ERROR as one entry that names the unreachable dependency

### Requirement: Analytics log lines carry the analytics mark

A log line that a backend process writes for analysis beyond operations SHALL carry the analytics mark and exactly one topic from this list: job_result, notification_delivery, catalog_review, catalog_sync, payment. The mark and the topic SHALL be recorded as labels of the log entry, not inside the message, so that one routing rule on the mark selects every such line, whatever its message or topic. A log line that carries a fan's email, name, phone number or address SHALL NOT carry the mark.

#### Scenario: Job summary
- **WHEN** the concert discovery job writes its summary line at the end of a run
- **THEN** the entry is labelled with the analytics mark and the topic job_result

#### Scenario: New topic
- **WHEN** a line with a topic added later to the list is written
- **THEN** it is routed with the other marked lines without a change to the routing rule

#### Scenario: Line with personal data
- **WHEN** a line includes a fan's email address
- **THEN** it does not carry the analytics mark

### Requirement: Job summary lines report how far the run got

The summary line that a scheduled job writes at the end of a run SHALL report the number of items the run processed, the number of those that failed, the number that succeeded, and whether the run stopped early after consecutive failures. The succeeded count SHALL equal processed minus failed: an item the run did not reach, because it stopped early or was interrupted, SHALL NOT count as succeeded.

#### Scenario: Run stops after consecutive failures
- **WHEN** concert discovery has 140 followed artists, and after reaching 20 of them stops because 3 searches in a row failed, 5 failed in total
- **THEN** the summary line reports 20 processed, 5 failed, 15 succeeded, and that the run stopped early

#### Scenario: Run reaches every item
- **WHEN** concert discovery reaches all 140 followed artists and 2 searches fail
- **THEN** the summary line reports 140 processed, 2 failed, 138 succeeded, and that the run did not stop early

### Requirement: A normal stop or a retry is not logged as an error

A backend process SHALL NOT log at ERROR when it stops normally, when its health endpoint stops as part of shutdown, or when it cleans up after a start that failed. A retry while waiting for a dependency SHALL be logged at WARNING. When a start fails, the failure itself SHALL be the only ERROR entry for that start.

#### Scenario: Normal shutdown

- **WHEN** the workflow worker is stopped during a rollout
- **THEN** no entry is recorded at ERROR

#### Scenario: Waiting for the database

- **WHEN** the workflow worker retries reaching the database during startup
- **THEN** each retry is recorded at WARNING

#### Scenario: Failed start

- **WHEN** a backend process gives up at startup
- **THEN** exactly one entry is recorded at ERROR for that start

### Requirement: A failed try of a workflow step that is tried again is not logged as an error

A failed try of a workflow step that is tried again SHALL be logged at WARNING or below, also by the workflow engine. A process that a step calls records a request that it failed as it records any failed request: it cannot know that its caller tries again, and the failure is its own.

#### Scenario: Workflow step tried again

- **WHEN** a step of a workflow fails with Unavailable and succeeds on its next try
- **THEN** no entry is recorded at ERROR for the failed try

### Requirement: A shutdown logs an error only when work may be lost

A backend process SHALL log at WARNING or below what a stop interrupts without losing work: a workflow step that the next workflow worker runs again, and the last metrics and traces that the collector does not take. The process SHALL wait at most 5 seconds for that last export, so the rest of its shutdown still runs. Any other part of the shutdown that fails or does not end in time SHALL be logged at ERROR.

#### Scenario: Collector away during a stop

- **WHEN** a backend process stops while the collector refuses its connections or does not answer
- **THEN** the process ends its shutdown, the lost export is recorded at WARNING, and no entry is recorded at ERROR

#### Scenario: Workflow step interrupted by a stop

- **WHEN** the workflow worker stops while a workflow step goes on after the worker cancelled it
- **THEN** no entry is recorded at ERROR, and the next workflow worker runs the step again and ends the workflow

#### Scenario: Stop that hangs

- **WHEN** the workflow worker does not stop in time although no workflow step is running
- **THEN** the failed shutdown is recorded at ERROR

### Requirement: A condition that needs an admin is logged while the step is still tried again

When a requirement says an admin is told while a step is still being tried again, the process SHALL record that condition at ERROR in a line of its own once for every failed try, so an error alert sees it for as long as it holds. The failed try itself SHALL still be logged at WARNING or below ("A failed try of a workflow step that is tried again is not logged as an error").

#### Scenario: Admin needed while a step is tried again

- **WHEN** the release of a won ResaleEntry's card authorization fails with Unavailable after admission opened and is to be tried again
- **THEN** for that try one entry at ERROR says that the win is unresolved after admission opened, and the failed try is recorded at WARNING or below

#### Scenario: Condition lasting over several tries

- **WHEN** that release fails with Unavailable on two tries in a row after admission opened
- **THEN** two entries at ERROR say that the win is unresolved, one for each try

### Requirement: What a library logs goes through the process's log

What a library that a backend process uses logs SHALL be written as the process's own log lines are ("Every log line carries its severity"). A failure that the library reports while its caller still handles it, by returning it or trying again, SHALL be recorded at WARNING or below.

#### Scenario: Payment provider request fails

- **WHEN** a request to the payment provider fails and the provider's library logs the failure
- **THEN** that entry is recorded at WARNING or below

#### Scenario: Analytics event refused

- **WHEN** the analytics service refuses an event and its library logs the failure
- **THEN** that entry is recorded at WARNING or below

#### Scenario: Telemetry export fails

- **WHEN** sending metrics or traces fails
- **THEN** the failure is recorded at WARNING or below
