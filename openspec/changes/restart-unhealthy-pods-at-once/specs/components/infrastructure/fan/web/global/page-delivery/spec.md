## ADDED Requirements

### Requirement: An unhealthy web server is stopped within 15 seconds

When an instance of the web server of an app (fan, admin, organizer or reception) fails its health check, it SHALL be stopped within 15 seconds and started again. The wait that lets a stopping instance finish its requests during a release SHALL NOT delay this.

#### Scenario: Web server that stopped answering

- **WHEN** an instance of a web server fails its health check
- **THEN** it is stopped within 15 seconds and started again
