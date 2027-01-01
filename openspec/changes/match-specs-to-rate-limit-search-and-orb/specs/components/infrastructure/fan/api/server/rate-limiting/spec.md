## RENAMED Requirements

- FROM: `### Requirement: Rate limiter interceptor placement`
- TO: `### Requirement: A refused request is traced and logged, and a health check is never refused`

## MODIFIED Requirements

### Requirement: A refused request is traced and logged, and a health check is never refused

A request that the rate limiter refuses SHALL leave a trace and an access log entry, as every other request does, so that an operator can see who was refused and when. Health checks SHALL NOT be rate limited.

#### Scenario: Rate-limited request is traced and logged

- **WHEN** a request is rejected by the rate limiter
- **THEN** the rejection SHALL appear in the OpenTelemetry trace span
- **AND** the access log SHALL record the `ResourceExhausted` status

#### Scenario: Health check endpoints are exempt

- **WHEN** Kubernetes sends a health probe request
- **THEN** the rate limiter SHALL NOT apply to health check endpoints
