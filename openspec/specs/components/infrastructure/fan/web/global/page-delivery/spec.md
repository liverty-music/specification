# components/infrastructure/fan/web/global/page-delivery Specification

## Purpose
How the fan web app's pages and built files reach the browser: where a page's Content Security Policy is declared, how scripts and styles are compressed, and how large the start-up JavaScript may be.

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
