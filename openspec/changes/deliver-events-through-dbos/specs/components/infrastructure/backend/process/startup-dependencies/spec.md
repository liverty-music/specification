## ADDED Requirements

### Requirement: A database or sign-in service that is briefly unreachable does not end the process

A backend process SHALL NOT exit because the sign-in service or the database is unreachable while it starts. It SHALL keep trying to reach each dependency it needs before it can work for at least 5 minutes. Only after that SHALL it give up and exit with a failure.

#### Scenario: Database back within the wait

- **WHEN** the workflow worker starts while the database is unreachable, and the database becomes reachable 2 minutes later
- **THEN** the worker starts running workflows without having exited or restarted

#### Scenario: Database unreachable beyond the wait

- **WHEN** a backend process starts and the database stays unreachable for 6 minutes
- **THEN** the process keeps trying for at least 5 minutes and then exits with a failure

## REMOVED Requirements

### Requirement: An API server serves without the message broker

**Reason**: There is no message broker. An announcement is recorded in the product database, in the transaction of the change it announces.

**Migration**: `event-delivery` "An announcement is recorded with its fact" covers a call that announces; "A database or sign-in service that is briefly unreachable does not end the process" covers the start.

### Requirement: A briefly unreachable dependency does not end the process

**Reason**: The message broker is no longer a dependency.

**Migration**: replaced by "A database or sign-in service that is briefly unreachable does not end the process".
