# components/infrastructure/backend/process/client-address Specification

## Purpose

Which address identifies the caller of the fan, admin, organizer and reception APIs. The limits for callers without a sign-in (rate limiting, passkey recovery, sign-in links, unknown link tokens) count by this client address, and the access log records it. A wrong address makes strangers share one limit, or lets a caller escape it.

## Requirements

### Requirement: The client address is the one the load balancer saw

The load balancer SHALL write the address the request came from into the header `X-Client-Address` of every request to an API, replacing a value the caller sent. The fan app's web server SHALL NOT pass a caller's `X-Client-Address` on to the fan API. Every API SHALL use that value as the client address and SHALL NOT read `X-Forwarded-For` for it. When the header is missing or holds no IP address, the client address SHALL be the address of the connection.

#### Scenario: Two callers behind the load balancer

- **WHEN** requests arrive with `X-Client-Address: 203.0.113.5` and `X-Client-Address: 203.0.113.9`
- **THEN** their client addresses are 203.0.113.5 and 203.0.113.9

#### Scenario: Caller writes the header itself

- **WHEN** a caller at 203.0.113.5 sends `X-Client-Address: 192.0.2.1` to a public hostname of an API
- **THEN** the API receives `X-Client-Address: 203.0.113.5` only

#### Scenario: Request that did not pass the load balancer

- **WHEN** a request without `X-Client-Address` arrives on a connection from 10.0.0.7
- **THEN** the client address is 10.0.0.7

#### Scenario: Caller writes the header on a request the fan app passes on

- **WHEN** a caller sends `X-Client-Address` with a request for the sitemap or a link preview to the fan app, which asks the fan API for it
- **THEN** the fan API receives no value the caller wrote

### Requirement: A limit reached by one client leaves other clients alone

A limit that an API counts per client SHALL count by the client address. A client that has reached it SHALL NOT cause a call from another client address to be refused.

#### Scenario: Passkey recovery requests from two addresses

- **WHEN** one client address has made its 10 passkey recovery requests of the last 60 minutes and another client address makes its first
- **THEN** the call from the second address is not refused for the limit

### Requirement: The access log records the client address

Each access log entry of a request that came through the load balancer SHALL hold the client address as `x_client_address`.

#### Scenario: Forged address

- **WHEN** a request arrives with `X-Forwarded-For: 192.0.2.1,203.0.113.5,198.51.100.1` and `X-Client-Address: 203.0.113.5`
- **THEN** the entry's `x_client_address` is 203.0.113.5

### Requirement: A request through the load balancer without a client address is logged

When an API counts a caller by client address and the request came through the load balancer without an IP address in `X-Client-Address`, the API SHALL log an error, because all such callers then share one limit.

#### Scenario: Header missing behind the load balancer

- **WHEN** a call without a sign-in that came through the load balancer holds no IP address in `X-Client-Address`
- **THEN** the API logs an error
