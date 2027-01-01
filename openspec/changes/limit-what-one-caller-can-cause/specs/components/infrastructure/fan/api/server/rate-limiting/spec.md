## MODIFIED Requirements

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

### Requirement: Rate limit configuration via environment variables

Rate limit parameters SHALL be configurable via environment variables.

#### Scenario: Custom authenticated rate limit

- **WHEN** `RATE_LIMIT_AUTH_RPS` is set to `50` and `RATE_LIMIT_AUTH_BURST` is set to `100`
- **THEN** authenticated users SHALL be limited to 50 requests per second with a burst of 100

#### Scenario: Default values when not configured

- **WHEN** rate limit environment variables are not set
- **THEN** the system SHALL use defaults: authenticated 10 rps / 100 burst, unauthenticated 30 rps / 60 burst
