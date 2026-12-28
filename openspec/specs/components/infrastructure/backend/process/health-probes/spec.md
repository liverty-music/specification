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

An API server's readiness check SHALL report not ready while the database cannot be reached, and while the server is shutting down. Otherwise it SHALL report ready.

#### Scenario: Database unreachable

- **WHEN** the database cannot be reached
- **THEN** the readiness check reports not ready, and reports ready again once the database is reachable

#### Scenario: Shutting down

- **WHEN** the server has begun shutting down
- **THEN** the readiness check reports not ready

### Requirement: Health checks add no database load

However many readiness checks an API server receives at once, it SHALL run at most one database check at a time, using at most one database connection for health checks. It SHALL answer from a result at most 5 seconds old. A slow or unreachable database SHALL NOT make health checks open more database connections.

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
