# Spec Delta

## MODIFIED Requirements

### Requirement: Per-IP rate limiting for unauthenticated endpoints

The system SHALL enforce per-IP rate limiting on public (unauthenticated) Connect-RPC endpoints using a token bucket algorithm keyed on the client address (`components/infrastructure/backend/process/client-address`).

#### Scenario: Anonymous client within rate limit

- **WHEN** an unauthenticated client sends requests to public endpoints within the configured rate limit (default: 30 req/sec, burst 60)
- **THEN** all requests SHALL be processed normally

#### Scenario: Anonymous client exceeds rate limit

- **WHEN** an unauthenticated client exceeds the configured rate limit for public endpoints
- **THEN** the system SHALL return `connect.CodeResourceExhausted`

#### Scenario: IP extraction from X-Forwarded-For

- **WHEN** the request contains an `X-Forwarded-For` header (from GKE Ingress/load balancer)
- **THEN** the system SHALL use the second entry from the right, the caller's address as the load balancer saw it
- **AND** SHALL NOT use the rightmost entry, which is the load balancer's own address and the same for every caller
- **AND** SHALL NOT use an entry further left, which is client-supplied and trivially spoofable

#### Scenario: Another guest exceeds the rate limit

- **WHEN** one unauthenticated client exceeds the rate limit while a second client at another address sends 1 request per second
- **THEN** every request of the second client SHALL be processed normally
