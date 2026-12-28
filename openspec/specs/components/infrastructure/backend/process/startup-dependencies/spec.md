# components/infrastructure/backend/process/startup-dependencies Specification

## Purpose
How every backend process (an API server, the workflow worker or a job) treats the sign-in service and the database while it starts, so that a dependency that is briefly unreachable never stops the process.

## Requirements

### Requirement: The sign-in service is reached on first use

A backend process SHALL NOT contact the sign-in service while it starts. A call that needs the sign-in service while that service is unreachable SHALL fail as the operation it uses specifies. The first such call after the service recovers SHALL succeed, without the process restarting.

#### Scenario: Start while the sign-in service is down

- **WHEN** an API server starts while the sign-in service is unreachable
- **THEN** the server becomes ready and serves calls that do not need the sign-in service

#### Scenario: Recovery without restart

- **WHEN** a call that removes a sign-in identity fails because the sign-in service is unreachable, and the service then recovers
- **THEN** the next such call succeeds, without the process having restarted

### Requirement: A database or sign-in service that is briefly unreachable does not end the process

A backend process SHALL NOT exit because the sign-in service or the database is unreachable while it starts. It SHALL keep trying to reach each dependency it needs before it can work for at least 5 minutes. Only after that SHALL it give up and exit with a failure.

#### Scenario: Database back within the wait

- **WHEN** the workflow worker starts while the database is unreachable, and the database becomes reachable 2 minutes later
- **THEN** the worker starts running workflows without having exited or restarted

#### Scenario: Database unreachable beyond the wait

- **WHEN** a backend process starts and the database stays unreachable for 6 minutes
- **THEN** the process keeps trying for at least 5 minutes and then exits with a failure
