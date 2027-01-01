# Spec Delta

## ADDED Requirements

### Requirement: An overloaded API server recovers by itself

While an API server receives more calls than its database connections can answer, it SHALL keep answering calls and SHALL stay alive and ready. Within 10 seconds after the load falls to a rate it can answer, it SHALL answer as before the overload, without a restart.

#### Scenario: Three times the load, then a normal load

- **WHEN** calls that need the database arrive for 40 seconds at 3 times the rate the server's connections can answer, and then at half the rate they can answer
- **THEN** the server answers calls throughout, and every liveness check reports alive
- **AND** from 10 seconds after the load falls, fewer than 1% of the calls fail and 95% are answered within 1 second

## MODIFIED Requirements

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
