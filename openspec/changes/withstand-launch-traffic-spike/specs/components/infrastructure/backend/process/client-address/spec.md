# Spec Delta

## Purpose

Which address identifies the caller of the fan, admin, organizer and reception APIs. The limits for callers without a sign-in (rate limiting, email verification, passkey recovery, sign-in links, unknown link tokens) count by this client address, and the access log records it. A wrong address makes strangers share one limit, or lets a caller escape it.

## ADDED Requirements

### Requirement: The client address is the one the load balancer saw

The load balancer appends two addresses to `X-Forwarded-For`: the caller's, then its own. Every API SHALL use the second address from the right as the client address, and SHALL NOT use an address before it, which the caller can write. When the header holds fewer than two addresses, the request did not come through the load balancer, and the client address SHALL be the address of the connection.

#### Scenario: Two callers behind the load balancer

- **WHEN** requests arrive with `X-Forwarded-For: 203.0.113.5,198.51.100.1` and `X-Forwarded-For: 203.0.113.9,198.51.100.1`
- **THEN** their client addresses are 203.0.113.5 and 203.0.113.9

#### Scenario: Caller writes the header itself

- **WHEN** a caller at 203.0.113.5 sends `X-Forwarded-For: 192.0.2.1` and the load balancer makes it `192.0.2.1,203.0.113.5,198.51.100.1`
- **THEN** the client address is 203.0.113.5

#### Scenario: Request that did not pass the load balancer

- **WHEN** a request without `X-Forwarded-For` arrives on a connection from 10.0.0.7
- **THEN** the client address is 10.0.0.7

### Requirement: A limit reached by one client leaves other clients alone

A limit that an API counts per client SHALL count by the client address. A client that has reached it SHALL NOT cause a call from another client address to be refused.

#### Scenario: Email verifications from two addresses

- **WHEN** one client address has used its 10 email verifications of the last 60 minutes and another client address sends its first
- **THEN** the call from the second address is not refused for the limit

### Requirement: The access log records the client address

Each entry of an API's access log SHALL hold the client address as `remote_addr`.

#### Scenario: Forged address

- **WHEN** a caller at 203.0.113.5 sends `X-Forwarded-For: 192.0.2.1` through the load balancer
- **THEN** the entry's `remote_addr` is 203.0.113.5
