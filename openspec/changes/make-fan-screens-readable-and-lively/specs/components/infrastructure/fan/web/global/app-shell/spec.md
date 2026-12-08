## MODIFIED Requirements

### Requirement: Bootstrap failures SHALL surface a static error page

When any failure occurs between the page load and `Aurelia.start()` (network failure on `/config.json`, JSON parse error, schema validation failure, or environment cross-check failure), the SPA SHALL replace the document body with a minimal static error page that identifies the failure category and (in non-production environments) the underlying error message. On it the screen SHALL say in Japanese that the app could not start, offer a button that reloads the page, and show text whose contrast with its background is at least 4.5:1, in the app's own colors. A request for `/config.json` that gets no answer in time SHALL be reported as a timeout, not as a document that could not be read. The error page SHALL NOT depend on any Aurelia-provided UI primitive.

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
- **WHEN** the request for `/config.json` gets no answer in time
- **THEN** the error reports a timeout
