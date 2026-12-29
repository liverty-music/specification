# Spec Delta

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
