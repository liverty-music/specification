# Spec Delta

## MODIFIED Requirements

### Requirement: Bootstrap failures SHALL surface a static error page

When any failure occurs between the page load and `Aurelia.start()` (network failure on `/config.json`, JSON parse error, schema validation failure, environment cross-check failure, or a script the app needs to start that cannot be loaded), the SPA SHALL replace the document body with a minimal static error page that identifies the failure category and (in non-production environments) the underlying error message. On it the screen SHALL say in Japanese that the app could not start, offer a button that reloads the page, and show text whose contrast with its background is at least 4.5:1, in the app's own colors. A request for `/config.json` that gets no complete answer within 5 seconds SHALL be reported as a timeout, not as a document that could not be read. The limit SHALL count only the time the answer takes to arrive: an answer that arrived within it SHALL be used, however long the app's own scripts and stylesheets take to load. When a script the app needs to start cannot be loaded and the device is online, the app SHALL first reload itself, at most once in 1 minute, and show the error page only when the script still cannot be loaded. When the script that reports this cannot be loaded either, the page is left to the browser's own reload. The error page SHALL NOT depend on any Aurelia-provided UI primitive, or on the script that failed to load.

#### Scenario: Network failure on /config.json shows error page

- **WHEN** `/config.json` fetch returns a non-2xx status or fails with a network error
- **THEN** the document body SHALL be replaced with a static error block
- **AND** the block SHALL say アプリを起動できませんでした and offer a button that reloads the page
- **AND** the block SHALL include the HTTP status or error class for diagnosis

#### Scenario: Schema validation failure shows error page

- **WHEN** `/config.json` parses successfully but fails the required-field validation
- **THEN** the document body SHALL be replaced with the static error block
- **AND** the block SHALL name the offending field

#### Scenario: Readable on the dark theme
- **WHEN** the error page is shown
- **THEN** its text has a contrast of at least 4.5:1 with the background

#### Scenario: Configuration request times out
- **WHEN** the request for `/config.json` gets no complete answer within 5 seconds
- **THEN** the error reports a timeout

#### Scenario: The app's files load slowly
- **WHEN** `/config.json` is answered within 5 seconds
- **AND** the app's scripts and stylesheets finish loading more than 5 seconds after the request started
- **THEN** the app starts with that configuration

#### Scenario: A script needed to start fails once
- **WHEN** a script the app needs to start cannot be loaded, the device is online, and it loads on the next attempt
- **THEN** the app reloads itself once and starts

#### Scenario: A script needed to start keeps failing
- **WHEN** a script the app needs to start cannot be loaded again after that reload, or the device is offline
- **THEN** the error page says アプリを起動できませんでした and offers a button that reloads the page
- **AND** the app does not reload by itself again
