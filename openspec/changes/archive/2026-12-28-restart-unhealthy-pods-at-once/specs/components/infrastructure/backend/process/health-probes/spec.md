## ADDED Requirements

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
