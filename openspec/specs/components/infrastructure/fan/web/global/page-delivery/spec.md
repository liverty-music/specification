# components/infrastructure/fan/web/global/page-delivery Specification

## Purpose
How the fan web app's pages and built files reach the browser: where a page's Content Security Policy is declared, how scripts and styles are compressed, how large the start-up JavaScript and stylesheets may be, which files the app needs to start, and when the running app reloads for a file it cannot load. It also holds how the web servers of the fan, admin, organizer and reception apps behave: they answer for the built files of every release, keep a connection and finish their requests behind the load balancer, and are stopped when unhealthy. It holds when a release may roll out, too.

## Requirements

### Requirement: Pages send their Content Security Policy as a response header
Every page of the app SHALL send its Content Security Policy as a response header and SHALL NOT declare it in a `<meta>` element.

#### Scenario: A page is opened
- **WHEN** a browser requests a page of the app
- **THEN** the response carries the `Content-Security-Policy` header
- **AND** the document declares no policy of its own

### Requirement: Scripts and styles are served compressed
The app's built scripts and styles SHALL be served compressed with brotli to a browser that accepts it.

#### Scenario: A browser that accepts brotli asks for a script
- **WHEN** a browser that accepts brotli requests one of the app's built scripts
- **THEN** the response is brotli-encoded

### Requirement: Start-up code stays within its size budget
The JavaScript the app loads before its first screen SHALL be at most 430 kB when compressed with brotli.

#### Scenario: The start-up code of a build
- **WHEN** the start-up JavaScript of a production build is compressed with brotli
- **THEN** it is at most 430 kB

### Requirement: The first screen leaves out what it does not use
The JavaScript loaded before the first screen SHALL NOT include the OpenTelemetry SDK, the web-vitals library, the QR code encoder or the descriptor of `buf/validate/validate.proto`. The app SHALL load the first two beside the bootstrap, after it has started, and the encoder when the first entry code opens. Each SHALL be a chunk of its own, loaded only by a dynamic import. A request sent before the SDK has started carries no `traceparent` header and records no span; that SHALL NOT fail it.

#### Scenario: The first screen leaves out what it does not use
- **WHEN** a production build is checked after the build
- **THEN** the OpenTelemetry SDK, web-vitals and the QR code encoder each have a chunk of their own
- **AND** none of the three is in the start-up JavaScript

#### Scenario: The validate descriptor is not in the start-up code
- **WHEN** a production build is checked after the build
- **THEN** the start-up JavaScript does not contain the descriptor of `buf/validate/validate.proto`, which only the request validator reads
- **AND** the validator, loaded on the first RPC, still rejects a request that breaks a rule and accepts one that does not

#### Scenario: The encoder works without a connection
- **WHEN** a production build is checked after the build
- **THEN** the service worker precaches the chunks of the OpenTelemetry SDK, web-vitals and the QR code encoder
- **AND** a fan who opens an entry code at a venue with no connection gets the encoder from the device, as the tickets screen requires of the code ("with or without a connection")

#### Scenario: The encoder cannot be loaded
- **WHEN** the fan opens an entry code and the chunk of the QR code encoder cannot be loaded
- **THEN** the screen keeps its "making" text and the app logs the failure
- **AND** the next time the fan opens an entry code, the app tries to load the encoder again

#### Scenario: The entry code is shown once its encoder has loaded
- **WHEN** the fan opens an entry code
- **THEN** the screen shows its "making" text until the QR code encoder has loaded and a code has been signed
- **AND** it then shows the QR code

### Requirement: Start-up stylesheets stay within their size budget

The stylesheets of the app's own build that load before its first screen SHALL together be at most 50 kB when compressed with brotli, so that a first visit on a slow network does not wait for what its first screen does not draw.

#### Scenario: The start-up stylesheets of a build
- **WHEN** the stylesheets a production build holds and loads before its first screen are compressed with brotli
- **THEN** together they are at most 50 kB

### Requirement: The app starts with the files of the opened screen only

To show its first screen the app SHALL need no file that only another screen uses. The other screens' files SHALL be fetched after the first screen is shown, or when the fan opens them; a failure to fetch one ahead SHALL NOT affect the screen shown. When a file of the opened screen cannot be loaded while the app starts and the device is online, the app SHALL reload itself, at most once in 1 minute.

#### Scenario: Another screen's file cannot be loaded
- **WHEN** the fan opens the app on Welcome and the file of Timetable cannot be loaded, or has not arrived
- **THEN** Welcome is shown and works
- **AND** no error page appears

#### Scenario: The opened screen's file cannot be loaded at the start
- **WHEN** the file of the screen the app is opened on cannot be loaded while the app starts, and the device is online
- **THEN** the app reloads itself once
- **AND** shows that screen when the file loads then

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

### Requirement: An unhealthy web server is stopped within 15 seconds

When an instance of the web server of an app (fan, admin, organizer or reception) fails its health check, it SHALL be stopped within 15 seconds and started again. The wait that lets a stopping instance finish its requests during a release SHALL NOT delay this.

#### Scenario: Web server that stopped answering

- **WHEN** an instance of a web server fails its health check
- **THEN** it is stopped within 15 seconds and started again
