## ADDED Requirements

### Requirement: Idle connections to the sign-in servers outlive the load balancer's

The load balancer keeps an idle connection to a server for 600 seconds and may send the next request on it at any moment until then. The two sign-in servers (the one that serves the login pages and the one that serves the sign-in API) SHALL keep an idle connection for more than 600 seconds, so that a sign-in step never fails with a gateway error (502 or 503) because the server closed the connection first.

#### Scenario: Login form sent after a pause

- **WHEN** a fan sends a form of the login page and the load balancer forwards it on a connection that has been idle for 600 seconds
- **THEN** the connection is still open and the login page's server answers the form

### Requirement: A stopping sign-in server finishes its requests

When an instance of a sign-in server stops, the load balancer SHALL let the requests it has already sent there finish for up to 30 seconds, and the instance SHALL keep running for at least that long.

#### Scenario: Upgrade during a sign-in

- **WHEN** an upgrade replaces an instance of a sign-in server while it works on a request
- **THEN** the caller receives the answer of that request

### Requirement: A sign-in server that fails its health check is stopped without the wait for draining

The wait that lets a stopping instance finish its requests SHALL NOT delay the restart of an instance that failed its health check: such an instance receives no requests, and SHALL be stopped within 30 seconds.

#### Scenario: Restart of a sign-in server that stopped answering

- **WHEN** an instance of a sign-in server fails its health check
- **THEN** it is stopped within 30 seconds and started again

### Requirement: The load balancer records every sign-in request

The load balancer SHALL write a log entry for every request to a sign-in server, with its time, address, status and duration and with the reason when the load balancer ended it.

#### Scenario: Failed login form

- **WHEN** a form of the login page ends in a gateway error
- **THEN** the load balancer's log has an entry for that request with its status and the reason
