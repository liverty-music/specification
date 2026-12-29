# Spec Delta

## ADDED Requirements

### Requirement: Every captured error is reported to the team
Every error the `ErrorBoundaryService` captures SHALL be sent as an error report to the error-reporting service of the app's usage analytics, with analytics on or off, unless the error came from a browser extension. Failing to send a report SHALL NOT throw and SHALL NOT stop the banner from opening.

#### Scenario: Error is reported with its Error ID and steps
- **WHEN** a fan with analytics on opens the timetable, then the event detail, and an unhandled error occurs
- **THEN** one error report is sent with the banner's Error ID, the source "unhandled error" and the navigation steps for the timetable and the event detail

#### Scenario: Analytics off still sends the report
- **WHEN** a fan who turned analytics off in Settings hits an unhandled error
- **THEN** one error report is sent, as "The report of a fan with analytics off identifies nobody" says
- **AND** once it is accepted, the report email carries no 調査用の情報 block

#### Scenario: Reporting failure does not break the banner
- **WHEN** sending the error report throws
- **THEN** the banner still opens, and the report email carries the 調査用の情報 block

#### Scenario: Report accepted after the banner opened
- **WHEN** an error is captured before error reporting has finished loading, and the report is accepted once it loads
- **THEN** a report email built before the report is accepted carries the 調査用の情報 block, and one built after it does not

### Requirement: An error report says what failed and what led to it
With analytics on, an error report SHALL carry the error's type, message and stack resolved to the app's source; its cause, or a rejection value that is not an error object as it was; the Error ID; the error's source (unhandled error, unhandled rejection, navigation error, or the place that captured it); the steps before it; the current address under the query rule of `components/infrastructure/fan/web/global/analytics`; the app release; and the trace ID of the backend request it came from.

#### Scenario: Failed request carries its trace ID
- **WHEN** a request to the backend fails with Internal and the error reaches the `ErrorBoundaryService`
- **THEN** the error report carries the trace ID the request sent to the backend
- **AND** its steps include a failed-request step with the method name and the code Internal

#### Scenario: Error with a cause
- **WHEN** an error whose cause is another error is captured
- **THEN** the error report contains both errors

#### Scenario: Rejection with a plain value
- **WHEN** a promise is rejected with the object `{ code: 3 }` and nothing handles it
- **THEN** the error report records that value as the rejection, not the text `[object Object]`

### Requirement: An error report holds no token
No error report, with analytics on or off, SHALL contain authentication tokens, JWTs or OIDC `code`/`state` values; they are redacted before the report leaves the device.

#### Scenario: Tokens are redacted from the report
- **WHEN** an error whose message contains `Bearer abc.def` or a JWT is reported
- **THEN** the error report contains `Bearer [REDACTED]` or `[JWT_REDACTED]` in its place

### Requirement: The report of a fan with analytics off identifies nobody
With analytics off, an error report SHALL carry the error's type, message, stack and cause, the Error ID, the source, the current address without its query or order ID, the release and whether the app runs installed or in a tab. It SHALL carry no ID of the fan, device or visit, no steps and no trace ID, and no two reports SHALL share an ID. Steps taken while analytics is off SHALL never be sent. One page SHALL send at most 10 such reports within one minute.

#### Scenario: Error with analytics off
- **WHEN** a signed-in fan with analytics off opens the timetable, then the event detail, and a request to the backend fails with an unhandled error
- **THEN** the error report carries the banner's Error ID and the source "unhandled error"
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

## MODIFIED Requirements

### Requirement: Captured errors are stored and exposed for display
The system SHALL provide an `ErrorBoundaryService` as a DI singleton that captures, stores, and exposes errors for reactive UI display.

#### Scenario: Error is captured with context
- **WHEN** `ErrorBoundaryService.captureError(error, context?)` is called
- **THEN** the service SHALL create an `AppError` object containing the error message, stack trace, timestamp, Error ID, source context, and current route URL
- **AND** the service SHALL set `currentError` observable to the new `AppError`
- **AND** the service SHALL append the error to the circular error history buffer (max 20 entries)
- **AND** the service SHALL log the error via `ILogger`

#### Scenario: User dismisses error
- **WHEN** the user clicks the 閉じる (Close) button on the error banner
- **THEN** the service SHALL set `currentError` to `null`
- **AND** the error SHALL remain in the error history buffer

#### Scenario: Breadcrumb tracking
- **WHEN** the fan moves to another screen, a request to the backend fails, or the fan performs a key action
- **THEN** the service SHALL record a step with its type (navigation, failed request, action), a label, a timestamp and the current route
- **AND** a navigation step SHALL be labelled with the screen name, a failed-request step with the method name and the error code, and an action step with the action's name
- **AND** a step SHALL NOT contain text the fan typed, an id, or a query string
- **AND** the service SHALL keep the last 30 steps
- **AND** with analytics on, the steps SHALL be included in the error report sent to the team

#### Scenario: Same error does not reopen a closed banner
- **WHEN** the fan closed the banner for an error, and an error with the same message and source is captured again within 60 seconds
- **THEN** the error SHALL be added to the history and reported to the team
- **AND** the banner SHALL stay closed

#### Scenario: Same error does not replace the open banner
- **WHEN** the banner is open for an error and an error with the same message and source is captured again
- **THEN** the banner SHALL keep the first error, so its report email carries the first error's Error ID

## REMOVED Requirements

### Requirement: Captured errors are reported to the team
**Reason**: It stopped error reports when the fan turned analytics off, which the owner decided against on 2026-12-29, and it was longer than one requirement may be.
**Migration**: Its behavior continues in "Every captured error is reported to the team", "An error report says what failed and what led to it" and "An error report holds no token", with every scenario under its name except "Analytics off sends no report". "The report of a fan with analytics off identifies nobody" says what such a report may carry.
