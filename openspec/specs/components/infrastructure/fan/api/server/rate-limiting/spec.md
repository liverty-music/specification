# Rate Limiting

## Purpose

Limits how fast one fan, or one anonymous client by its IP address, can call the fan API server, so that a single caller cannot exhaust the server for everyone else. A caller over its limit is refused with ResourceExhausted; a signed-in fan is also told when to retry.

## Requirements

### Requirement: Per-user rate limiting for authenticated endpoints

The system SHALL enforce per-user rate limiting on all authenticated Connect-RPC endpoints using a token bucket algorithm keyed on the JWT `sub` claim.

#### Scenario: Authenticated user within rate limit

- **WHEN** an authenticated user sends requests within the configured rate limit (default: 10 req/sec, burst 100)
- **THEN** all requests SHALL be processed normally

#### Scenario: Authenticated user exceeds rate limit

- **WHEN** an authenticated user exceeds the configured rate limit
- **THEN** the system SHALL return `connect.CodeResourceExhausted`
- **AND** the response SHALL include a `Retry-After` header

#### Scenario: Different users have independent rate limits

- **WHEN** user A exceeds their rate limit
- **THEN** user B's requests SHALL NOT be affected

#### Scenario: Guest data merged at sign-up

- **WHEN** a fan signs up with 30 follows and 30 hype levels made as a guest, which the app sends in 60 calls, and the app makes 20 other calls in the same second
- **THEN** every call is served

### Requirement: Per-IP rate limiting for unauthenticated endpoints

The system SHALL enforce per-IP rate limiting on public (unauthenticated) Connect-RPC endpoints using a token bucket algorithm keyed on the client address (`components/infrastructure/backend/process/client-address`).

#### Scenario: Anonymous client within rate limit

- **WHEN** an unauthenticated client sends requests to public endpoints within the configured rate limit (default: 30 req/sec, burst 60)
- **THEN** all requests SHALL be processed normally

#### Scenario: Anonymous client exceeds rate limit

- **WHEN** an unauthenticated client exceeds the configured rate limit for public endpoints
- **THEN** the system SHALL return `connect.CodeResourceExhausted`

#### Scenario: IP extraction from X-Forwarded-For

- **WHEN** a request holds both `X-Client-Address` and `X-Forwarded-For`
- **THEN** the system SHALL count it by the address in `X-Client-Address`
- **AND** SHALL NOT use any entry of `X-Forwarded-For`, whose last entry is the load balancer's own address and whose first entries the caller can write

#### Scenario: Another guest exceeds the rate limit

- **WHEN** one unauthenticated client exceeds the rate limit while a second client at another address sends 1 request per second
- **THEN** every request of the second client SHALL be processed normally

### Requirement: A refused request is traced and logged, and a health check is never refused

A request that the rate limiter refuses SHALL leave a trace and an access log entry, as every other request does, so that who was refused, and when, can be looked up. Health checks SHALL NOT be rate limited.

#### Scenario: Rate-limited request is traced and logged

- **WHEN** a request is rejected by the rate limiter
- **THEN** the rejection SHALL appear in the OpenTelemetry trace span
- **AND** the access log SHALL record the `ResourceExhausted` status

#### Scenario: Health check endpoints are exempt

- **WHEN** Kubernetes sends a health probe request
- **THEN** the rate limiter SHALL NOT apply to health check endpoints

### Requirement: Rate limiter memory management

The system SHALL evict idle rate limiter entries to prevent unbounded memory growth.

#### Scenario: Idle limiter eviction

- **WHEN** a rate limiter entry has not been accessed for 10 minutes
- **THEN** the system SHALL remove the entry from memory

#### Scenario: Evicted user resumes activity

- **WHEN** an evicted user sends a new request
- **THEN** a fresh rate limiter SHALL be created with full burst capacity

### Requirement: Rate limit configuration via environment variables

Rate limit parameters SHALL be configurable via environment variables.

#### Scenario: Custom authenticated rate limit

- **WHEN** `RATE_LIMIT_AUTH_RPS` is set to `50` and `RATE_LIMIT_AUTH_BURST` is set to `100`
- **THEN** authenticated users SHALL be limited to 50 requests per second with a burst of 100

#### Scenario: Default values when not configured

- **WHEN** rate limit environment variables are not set
- **THEN** the system SHALL use defaults: authenticated 10 rps / 100 burst, unauthenticated 30 rps / 60 burst
