## MODIFIED Requirements

### Requirement: A sign-in server that fails its health check is stopped without the wait for draining

The wait that lets a stopping instance finish its requests SHALL NOT delay the restart of an instance that failed its health check: such an instance SHALL be stopped within 15 seconds.

#### Scenario: Restart of a sign-in server that stopped answering

- **WHEN** an instance of a sign-in server fails its health check
- **THEN** it is stopped within 15 seconds and started again
