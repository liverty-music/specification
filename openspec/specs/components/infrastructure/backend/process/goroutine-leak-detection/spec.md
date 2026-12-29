# components/infrastructure/backend/process/goroutine-leak-detection Specification

## Purpose
How a backend process that is stuck is found while its health check still answers: it counts its own goroutines that can never run again, and admins are told when some stay.

## Requirements

### Requirement: Every long-running process counts its leaked goroutines

Every backend process that serves until it is stopped (the API servers, the workflow worker, the identity service and the process that decodes uploaded images) SHALL count, from its start and at least every 5 minutes, its leaked goroutines: those blocked for good on a channel, a mutex or a condition variable. No setting SHALL turn this off. Jobs, which end by themselves, do not count.

#### Scenario: Profile of a healthy process

- **WHEN** an admin reads the goroutine leak profile of a running process that has no leaked goroutine
- **THEN** the profile is empty

### Requirement: The leaked goroutine count is reported as a metric, 0 included

Every backend process that serves until it is stopped SHALL report its count of leaked goroutines as a metric that names its service and the running instance, 0 included, so that a process that does not count is not taken for one without leaks. No setting SHALL turn this off.

#### Scenario: Goroutine blocked for good

- **WHEN** a goroutine of a running process waits on a channel that nothing can ever send to
- **THEN** the process reports a count of at least 1

### Requirement: The goroutine leak profile is readable only from inside the Pod

Each of these processes SHALL serve a profile that lists every leaked goroutine with the place it is blocked at, without a restart. Another Pod or the internet SHALL NOT reach it.

#### Scenario: Another Pod asks for the profile

- **WHEN** another Pod connects to the profile's port
- **THEN** the connection is refused

### Requirement: A leak that stays raises an alert

When a process reports leaked goroutines for 10 minutes without a break, admins SHALL be alerted, with the name of the service the process reports. A count that returns to 0 within the 10 minutes SHALL NOT raise the alert.

#### Scenario: Leak that stays

- **WHEN** the workflow worker reports 1 leaked goroutine for 10 minutes
- **THEN** admins are alerted, and the alert names the workflow worker
