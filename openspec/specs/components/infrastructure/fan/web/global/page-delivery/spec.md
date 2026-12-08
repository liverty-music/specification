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
The JavaScript the app loads before its first screen SHALL be at most 430 kB when compressed with brotli, and a change that exceeds it SHALL fail the build checks.

#### Scenario: A change grows the start-up code past the budget
- **WHEN** the production build's start-up JavaScript is larger than 430 kB compressed
- **THEN** the build check fails and names the size and the budget
