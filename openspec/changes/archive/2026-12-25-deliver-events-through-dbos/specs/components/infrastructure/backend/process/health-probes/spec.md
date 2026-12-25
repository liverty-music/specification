## MODIFIED Requirements

### Requirement: API liveness reflects only the process

An API server's liveness check SHALL report alive whenever the process can answer it, whether or not the database or the sign-in service is reachable.

#### Scenario: Database unreachable

- **WHEN** the database becomes unreachable while an API server is running
- **THEN** its liveness check keeps reporting alive, and the process is not restarted

## REMOVED Requirements

### Requirement: Event consumer liveness reflects consumption, not broker reachability

**Reason**: The event consumer process and the message broker are removed.

**Migration**: The processes that handle announcements follow `durable-workflows` "The workflow worker is ready only once it runs workflows"; a delivery that nothing starts is reported by `event-delivery` "A delivery that does not start is reported".
