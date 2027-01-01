# components/infrastructure/backend/process/metrics-export Specification

## Purpose
How the metrics of backend processes reach the monitoring service: each running process records its own values, so processes that run the same service at the same time, such as two API servers, do not overwrite or reject each other's points. Points that a process exports every minute also arrive without gaps caused by an idle connection.

## Requirements

### Requirement: Each process records its metrics apart from the others

Every backend process SHALL export its metrics and traces with an identifier of the running instance that no other instance running the same service at the same time has. Two processes that report the same service name SHALL record two separate series of each metric, and a point of one SHALL NOT be rejected because of a point of the other.

#### Scenario: Two servers of one service

- **WHEN** two API server processes with the same service name each export the number of their active database connections
- **THEN** the monitoring service holds one series for each process

### Requirement: Regular exports are not lost to an idle connection

A backend process SHALL export its metrics every minute, and an export SHALL NOT be lost because the connection to the collector was idle since the export before it. A backend process SHALL keep an idle connection to the collector for 90 seconds, and the collector SHALL keep it for more than 90 seconds, so that only the process closes an idle connection.

#### Scenario: Next export on the same connection

- **WHEN** a backend process exports its metrics, sends nothing for a minute and exports them again on the same connection
- **THEN** the collector still holds the connection open, and the monitoring service records the points of both exports

#### Scenario: Process stays idle

- **WHEN** a backend process sends nothing to the collector for 90 seconds
- **THEN** the process closes the connection before the collector does, and its next export opens a new one

### Requirement: The last export of a process is sent on its own

A backend process SHALL export its metrics once more when it stops. The collector SHALL send every export to the monitoring service in a request of its own, because the service takes one point of a series in a request and rejects the second.

#### Scenario: Process stops right after a regular export

- **WHEN** a backend process exports its metrics and stops 3 seconds later
- **THEN** the collector sends the regular export and the last one in two requests, and neither request holds two points of one series

### Requirement: Alerts find a metric under its own name

The monitoring service SHALL record each metric that a backend process exports as `workload.googleapis.com/` followed by the name the process gave it, with the labels the process gave it, on the monitored resource `generic_task`. The alerts read metrics by these values, and an alert whose metric is recorded under any other stops firing without an error.

#### Scenario: Alert on undelivered announcements

- **WHEN** a backend process exports the age of the oldest undelivered announcement as `event_delivery.oldest_undelivered_age_seconds`
- **THEN** the monitoring service records it as `workload.googleapis.com/event_delivery.oldest_undelivered_age_seconds` on `generic_task`, where the alert on undelivered announcements reads it
