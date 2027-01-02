## Purpose

What the team receives when something fails in the fan app that no screen handled: one error report per error, sent without the fan doing anything, which says what failed and what led to it and holds no token.

## ADDED Requirements

### Requirement: Every unhandled error is captured from the start
The system SHALL capture every unhandled error and unhandled promise rejection from the moment the application starts. Capturing them SHALL leave the browser's own error log in place, SHALL keep a handler registered earlier by another script working, and SHALL never throw themselves.

#### Scenario: Unhandled synchronous error is caught
- **WHEN** an unhandled error occurs anywhere in the application
- **THEN** the system SHALL intercept the error
- **AND** the system SHALL capture the error with the source "unhandled error"
- **AND** the browser SHALL still log the error to its console

#### Scenario: Unhandled promise rejection is caught
- **WHEN** a promise rejects without a `.catch()` handler
- **THEN** the system SHALL intercept the rejection
- **AND** the system SHALL capture the rejection reason, as it was rejected, with the source "unhandled rejection"
- **AND** the browser SHALL still log the rejection to its console

#### Scenario: An earlier error handler keeps working
- **WHEN** another script registered its own handler for unhandled errors before the application started, and an unhandled error occurs
- **THEN** that handler SHALL still receive the error
- **AND** the system SHALL capture the error as well

#### Scenario: Error without an error object keeps its location
- **WHEN** the browser reports an unhandled error with a message, file, line and column but no error object (a script error from another origin, for example)
- **THEN** the captured error SHALL carry that message, file, line and column

#### Scenario: Error raised by a browser extension
- **WHEN** an unhandled error or rejection is raised from a browser extension's code (an address starting with `chrome-extension://`, `moz-extension://`, `safari-extension:` or `safari-web-extension:`)
- **THEN** the system SHALL NOT report the error to the team

### Requirement: Every captured error is reported to the team

Every error the app captures SHALL be sent as an error report to the error-reporting service of the app's usage analytics, with analytics on or off, unless the error came from a browser extension. An error caught in more than one place SHALL be sent once, with the source that caught it first. The fan SHALL see nothing of the capture or the report. Failing to send a report SHALL NOT throw.

#### Scenario: Error is reported with its steps

- **WHEN** a fan with analytics on opens the timetable, then the event detail, and an unhandled error occurs
- **THEN** one error report is sent with the source "unhandled error" and the navigation steps for the timetable and the event detail
- **AND** nothing on the screen changes

#### Scenario: Analytics off still sends the report

- **WHEN** a fan who turned analytics off in Settings hits an unhandled error
- **THEN** one error report is sent, as "The report of a fan with analytics off identifies nobody" says

#### Scenario: An error that is caught twice

- **WHEN** a screen's code cannot be fetched, so the navigation fails and its promise rejects with the same error
- **THEN** one error report is sent, with the source "navigation error"

#### Scenario: Reporting fails

- **WHEN** sending the error report throws
- **THEN** the app goes on and the fan sees nothing

#### Scenario: Error before error reporting has loaded

- **WHEN** an error is captured before error reporting has finished loading
- **THEN** its report is sent once error reporting has loaded

### Requirement: An error report says what failed and what led to it
With analytics on, an error report SHALL carry the error's type, message and stack resolved to the app's source; its cause, or a rejection value that is not an error object as it was; the error's source (unhandled error, unhandled rejection, navigation error, or the place that captured it); the steps before it; the current address under the query rule of `components/infrastructure/fan/web/global/analytics`; the app release; and the trace ID of the backend request it came from.

#### Scenario: Failed request carries its trace ID
- **WHEN** a request to the backend fails with Internal and the error is captured
- **THEN** the error report carries the trace ID the request sent to the backend
- **AND** its steps include a failed-request step with the method name and the code Internal

#### Scenario: Error with a cause
- **WHEN** an error whose cause is another error is captured
- **THEN** the error report contains both errors

#### Scenario: Rejection with a plain value
- **WHEN** a promise is rejected with the object `{ code: 3 }` and nothing handles it
- **THEN** the error report records that value as the rejection, not the text `[object Object]`

#### Scenario: Breadcrumb tracking
- **WHEN** the fan moves to another screen, a request to the backend fails, or the fan performs a key action, and an error follows with analytics on
- **THEN** the error report lists each step with its type (navigation, failed request, action), a label and a time
- **AND** a navigation step SHALL be labelled with the screen name, a failed-request step with the method name and the error code, and an action step with the action's name
- **AND** a step SHALL NOT contain text the fan typed, an id, or a query string

### Requirement: An error report holds no token
No error report, with analytics on or off, SHALL contain authentication tokens, JWTs or OIDC `code`/`state` values; they are redacted before the report leaves the device.

#### Scenario: Tokens are redacted from the report
- **WHEN** an error whose message contains `Bearer abc.def` or a JWT is reported
- **THEN** the error report contains `Bearer [REDACTED]` or `[JWT_REDACTED]` in its place

### Requirement: The report of a fan with analytics off identifies nobody
With analytics off, an error report SHALL carry the error's type, message, stack and cause, the source, the current address without its query or order ID, the release and whether the app runs installed or in a tab. It SHALL carry no ID of the fan, device or visit, no steps and no trace ID, and no two reports SHALL share an ID. Steps taken while analytics is off SHALL never be sent. One page SHALL send at most 10 such reports within one minute.

#### Scenario: Error with analytics off
- **WHEN** a signed-in fan with analytics off opens the timetable, then the event detail, and a request to the backend fails with an unhandled error
- **THEN** the error report carries the source "unhandled error"
- **AND** it carries no user ID, no device ID, no steps and no trace ID

#### Scenario: Error on a filtered timetable with analytics off
- **WHEN** a fan with analytics off hits an unhandled error on `/timetable?artists=a1,a2&journey=tour`
- **THEN** the error report's current address is `/timetable`, and the report contains neither `a1` nor `a2`

#### Scenario: Error on an order's page with analytics off
- **WHEN** a fan with analytics off hits an unhandled error on `/orders/<orderId>`
- **THEN** the report contains no `<orderId>`

#### Scenario: Two errors of one fan with analytics off
- **WHEN** a fan with analytics off hits two unhandled errors on one visit
- **THEN** two error reports are sent, and they have no ID in common

#### Scenario: Analytics turned on after some steps
- **WHEN** a fan with analytics off opens the timetable, turns analytics on in Settings and then hits an unhandled error
- **THEN** the error report's steps do not include the timetable

#### Scenario: An error that repeats without end
- **WHEN** the same error occurs 100 times within a second for a fan with analytics off
- **THEN** 10 error reports are sent

### Requirement: Navigating away from a route suppresses its cancelled fetch as an error
Leaving a menu-tab screen before its content arrives SHALL cancel the request, and the fan SHALL see no error for it.

#### Scenario: Leaving the tab aborts the request
- **WHEN** the fan leaves a menu-tab screen before its content arrives
- **THEN** the request SHALL be cancelled
- **AND** the cancellation SHALL NOT be logged as an error or shown to the fan
