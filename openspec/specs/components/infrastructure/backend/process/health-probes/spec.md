# components/infrastructure/backend/process/health-probes Specification

## Purpose
What the liveness and readiness checks of the backend's API servers and of the identity service report, and how fast an unhealthy API server, identity service or series image process is stopped. The platform should restart only a process that cannot recover by itself, and should route traffic only to a process that can serve it, without the checks adding load to the database.

## Requirements

### Requirement: API liveness reflects only the process

An API server's liveness check SHALL report alive whenever the process can answer it, whether or not the database or the sign-in service is reachable.

#### Scenario: Database unreachable

- **WHEN** the database becomes unreachable while an API server is running
- **THEN** its liveness check keeps reporting alive, and the process is not restarted

### Requirement: API readiness reflects the database

An API server's readiness check SHALL report not ready while the database cannot be reached, and while the server is shutting down. Otherwise it SHALL report ready, also while all its database connections are in use and calls wait for one: taking a busy server out of service would only move its load to the others.

#### Scenario: Database unreachable

- **WHEN** the database cannot be reached
- **THEN** the readiness check reports not ready, and reports ready again once the database is reachable

#### Scenario: Shutting down

- **WHEN** the server has begun shutting down
- **THEN** the readiness check reports not ready

#### Scenario: Every database connection in use

- **WHEN** calls that need the database arrive for 40 seconds at 3 times the rate the server's connections can answer
- **THEN** every readiness check in that time reports ready

#### Scenario: Long queries hold every connection

- **WHEN** a ready server's connections are all held for 20 seconds by queries the database is still working on
- **THEN** every readiness check in that time reports ready

#### Scenario: Database lost while every connection is in use

- **WHEN** the database becomes unreachable while calls hold every connection of the server
- **THEN** the readiness check reports not ready within 45 seconds

### Requirement: Health checks add no database load

However many readiness checks an API server receives at once, it SHALL run at most one database check at a time, using at most one database connection for health checks. It SHALL answer from a result at most 5 seconds old, or from the last result while no connection becomes free for the check. A slow or unreachable database SHALL NOT make health checks open more database connections.

#### Scenario: Concurrent checks against a slow database

- **WHEN** 10 readiness checks arrive within one second while each database check takes 8 seconds
- **THEN** one database check runs, all 10 checks share its result, and the server holds no more database connections than before the checks

### Requirement: Identity service health reflects only the process

The identity service has no database. Its liveness check SHALL report alive whenever the process can answer it. Its readiness check SHALL report ready once it accepts requests from its callers, and not ready while it is shutting down. Neither check SHALL depend on whether the identity provider is reachable; while the identity provider is unreachable, a request to the identity service SHALL fail with Unavailable.

#### Scenario: Identity provider unreachable

- **WHEN** the identity provider cannot be reached
- **THEN** the identity service stays alive and ready, and a request to it fails with Unavailable

#### Scenario: Identity service shutting down

- **WHEN** the identity service is shutting down
- **THEN** its readiness check reports not ready

### Requirement: An unhealthy backend process is stopped within 15 seconds

When an API server, the identity service or the series image process fails its liveness check, or an API server does not become alive in the time it has to start, it SHALL be stopped within 15 seconds of that decision and started again. The wait that lets a stopping instance finish its calls during a release SHALL NOT delay this.

#### Scenario: API server that stopped answering

- **WHEN** an API server fails its liveness check
- **THEN** it is stopped within 15 seconds and started again

#### Scenario: API server that does not finish starting

- **WHEN** an API server is not alive at the end of the time it has to start
- **THEN** it is stopped within 15 seconds and started again

#### Scenario: Internal process that stopped answering

- **WHEN** the identity service or the series image process fails its liveness check
- **THEN** it is stopped within 15 seconds and started again

### Requirement: An overloaded API server recovers by itself

While an API server receives more calls than its database connections can answer, it SHALL keep answering calls and SHALL stay alive and ready. Within 10 seconds after the load falls to a rate it can answer, it SHALL answer as before the overload, without a restart.

#### Scenario: Three times the load, then a normal load

- **WHEN** calls that need the database arrive for 40 seconds at 3 times the rate the server's connections can answer, and then at half the rate they can answer
- **THEN** the server answers calls throughout, and every liveness check reports alive
- **AND** from 10 seconds after the load falls, fewer than 1% of the calls fail and 95% are answered within 1 second
