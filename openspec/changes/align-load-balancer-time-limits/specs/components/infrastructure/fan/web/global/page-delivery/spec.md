## ADDED Requirements

### Requirement: Idle connections to the web servers outlive the load balancer's

The load balancer keeps an idle connection to a web server for 600 seconds and may send the next request on it at any moment until then. The web server of each app (fan, admin, organizer and reception) SHALL keep an idle connection for more than 600 seconds, so that a page or a file never fails with a gateway error (502 or 503) because the server closed the connection first.

#### Scenario: Page opened after a quiet period

- **WHEN** the load balancer asks a web server of any of the four apps for a page on a connection that has been idle for 600 seconds
- **THEN** the connection is still open and the page is served

### Requirement: A stopping web server finishes its requests

When an instance of the web server of an app (fan, admin, organizer or reception) stops, the load balancer SHALL let the requests it has already sent there finish for up to 30 seconds, and the instance SHALL keep running for at least that long.

#### Scenario: Release while a page loads

- **WHEN** a release replaces a web server's instance while it sends a page or a file
- **THEN** the browser receives the whole page or file
