# Spec Delta

## MODIFIED Requirements

### Requirement: Per-user rate limiting for authenticated endpoints

The system SHALL enforce per-user rate limiting on all authenticated Connect-RPC endpoints using a token bucket algorithm keyed on the JWT `sub` claim. Each fan API instance SHALL keep its own buckets, so with several instances a user's requests are limited per instance that serves them.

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

#### Scenario: Requests spread over two instances

- **WHEN** the fan API runs 2 instances and one user's requests are spread over both
- **THEN** each instance limits the requests it serves to the configured rate, so the user is refused only after exceeding the rate on one instance

### Requirement: Per-IP rate limiting for unauthenticated endpoints

The system SHALL enforce per-IP rate limiting on public (unauthenticated) Connect-RPC endpoints using a token bucket algorithm keyed on the client address (`components/infrastructure/backend/process/client-address`). Each fan API instance SHALL keep its own buckets, so with several instances a client address's requests are limited per instance that serves them; the edge limit per client address bounds the total across instances.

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

#### Scenario: Anonymous requests spread over two instances

- **WHEN** the fan API runs 2 instances and one address's unauthenticated requests are spread over both
- **THEN** each instance limits the requests it serves to the configured rate, so the address is refused only after exceeding the rate on one instance

## ADDED Requirements

### Requirement: An edge limit per client address protects the fan API

Before a request reaches a fan API instance, the load balancer SHALL count requests per client address to the fan API's public address, leaving out its own health checks. While the limit is in observation mode, a request over the limit SHALL be served and counted; once enforced, it SHALL be refused with HTTP 429 and never reach an instance. The limit SHALL be TODO(threshold) requests per minute per address, set from the observed traffic before the limit is enforced.

#### Scenario: Over the limit while observing

- **WHEN** one address sends more requests per minute than the limit while the limit is in observation mode
- **THEN** every request is served, and each one over the limit is counted as a match of the limit

#### Scenario: Over the limit once enforced

- **WHEN** one address sends more requests per minute than the limit after the limit is enforced
- **THEN** the requests over the limit are answered with HTTP 429 and no fan API instance receives them

#### Scenario: Normal use

- **WHEN** a fan uses the app as usual, below the limit
- **THEN** no request is counted or refused by the limit

### Requirement: Known attack patterns are filtered at the edge

The load balancer SHALL compare every request to the fan API with the preconfigured rules for SQL injection, cross-site scripting, local and remote file inclusion and remote code execution. While the rules are in observation mode a matching request SHALL be served and counted; once enforced it SHALL be refused with HTTP 403.

#### Scenario: Attack pattern while observing

- **WHEN** a request whose query carries a SQL injection pattern reaches the load balancer while the rules are in observation mode
- **THEN** the request is served and counted as a match of the SQL injection rule

#### Scenario: Attack pattern once enforced

- **WHEN** the same request arrives after the rules are enforced
- **THEN** it is answered with HTTP 403 and no fan API instance receives it

### Requirement: An admin is alerted when edge rules match more than usual

An admin SHALL be alerted in the alert chat when the requests matched by one edge rule within 5 minutes exceed that rule's alert threshold, in observation mode and in enforcing mode alike. Each rule's threshold SHALL be TODO(threshold) matches per 5 minutes, set from the matches observed during the observation period.

#### Scenario: Burst of matches

- **WHEN** one edge rule matches more requests within 5 minutes than its threshold
- **THEN** an admin is alerted with the rule's name and whether it is observing or enforcing
