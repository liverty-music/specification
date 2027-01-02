## MODIFIED Requirements

### Requirement: An overlay does not move the screen

A snack or a sheet SHALL appear over the screen and take no room in its layout: the page header, the navigation bar and the content stay where they were.

#### Scenario: A snack appears

- **WHEN** a snack appears over a screen
- **THEN** the page header and the navigation bar stay where they were

### Requirement: A failed start is reported to the team
When the app shows the static error page, or a page error in the place of its first screen, it SHALL send one error report, with analytics on or off. The static error page's report SHALL need no further file of the app. A report that cannot be sent SHALL leave the error as it is. While the app reloads itself for a file that could not be loaded, it SHALL show no error and send no report. An app whose configuration names no error-reporting service (a local build) SHALL send nothing.

#### Scenario: The entry script cannot be loaded
- **WHEN** the entry script cannot be loaded, and again after the app's own reload
- **THEN** one error report is sent, and it names that file

#### Scenario: The entry script throws while it runs
- **WHEN** the entry script throws a TypeError before the app starts
- **THEN** one error report is sent with the type, the message and the stack of that error

#### Scenario: The configuration cannot be loaded
- **WHEN** the request for `/config.json` is answered with status 404
- **THEN** one error report is sent, and its message names `config.json` and the status

#### Scenario: The configuration is not valid JSON
- **WHEN** `/config.json` holds a comma too many, so that no fan's app can read it, and still names the error-reporting service
- **THEN** one error report is sent, and its message names `config.json`

#### Scenario: The opened screen's file cannot be loaded
- **WHEN** the file of the screen the fan opens the app on cannot be loaded, and again after the app's own reload
- **THEN** a page error stands in the place of that screen, and the static error page is not shown
- **AND** one error report is sent, and it names that file

#### Scenario: A reload repairs the start
- **WHEN** a file the app needs to start cannot be loaded, and the app's own reload loads it
- **THEN** the app starts and no error report is sent

#### Scenario: Analytics off
- **WHEN** a fan who turned analytics off in Settings opens the app and it fails to start
- **THEN** one error report is sent, with the same content as with analytics on

#### Scenario: The report cannot be sent
- **WHEN** the app fails to start and the error-reporting service does not answer
- **THEN** the error page is shown with its reload button

## ADDED Requirements

### Requirement: An address that matches no screen shows a 404 page

An address that matches no screen, also one that goes on below a screen's address, SHALL show a page saying 404 that links to the Timetable.

#### Scenario: 404 fallback route

- **WHEN** a fan opens an address that matches no screen, such as `/no/such/page` or `/tickets/no-such-page`
- **THEN** a page saying 404 is displayed, and it links to the Timetable
