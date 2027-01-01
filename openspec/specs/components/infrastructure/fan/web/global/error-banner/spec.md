# Error Banner

## Purpose

When something fails that the app did not handle, the fan stays on a working page and a banner offers to reload, to close or to email the team, which gets an error report that holds no token. A fetch cancelled because the fan left a screen is not an error.

## Requirements

### Requirement: Global Error Handler Registration
The system SHALL capture every unhandled error and unhandled promise rejection from the moment the application starts. Capturing them SHALL leave the browser's own error log in place, SHALL keep a handler registered earlier by another script working, and SHALL never throw themselves.

#### Scenario: Unhandled synchronous error is caught
- **WHEN** an unhandled error occurs anywhere in the application
- **THEN** the system SHALL intercept the error
- **AND** the system SHALL generate a unique Error ID in the format `ERR-{8-char-hex}`
- **AND** the system SHALL capture the error with the source "unhandled error"
- **AND** the browser SHALL still log the error to its console

#### Scenario: Unhandled promise rejection is caught
- **WHEN** a promise rejects without a `.catch()` handler
- **THEN** the system SHALL intercept the rejection
- **AND** the system SHALL generate a unique Error ID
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
- **THEN** the system SHALL NOT open the error banner
- **AND** the system SHALL NOT report the error to the team

### Requirement: Navigating away from a route suppresses its cancelled fetch as an error
Leaving a menu-tab screen before its content arrives SHALL cancel the request, and the fan SHALL see no error for it.

#### Scenario: Leaving the tab aborts the request
- **WHEN** the fan leaves a menu-tab screen before its content arrives
- **THEN** the request SHALL be cancelled
- **AND** the cancellation SHALL NOT be logged as an error or shown to the fan

### Requirement: The banner's text comes from the app's catalog

The error banner SHALL show a title, a message and its button labels from the app's own catalog in the fan's language, and SHALL NOT show the captured error's message or its Error ID. The banner's message SHALL be the same whether or not the error was reported to the team. The error's message stays in the browser console log and, when the error was not reported, in the report email; the Error ID stays in the report email.

#### Scenario: Unhandled error shows fixed copy

- **WHEN** an unhandled promise rejection with the message `Cannot read properties of undefined (reading 'id')` opens the error banner for a fan using Japanese
- **THEN** the banner shows ⚡️ライブ中にアクシデント発生⚡️ and the message, and neither `Cannot read properties` nor the Error ID appears in the banner

### Requirement: The banner's title and message

The error banner's title and message SHALL be these, the message shown as its three lines:

| | Japanese | English |
|---|---|---|
| title | ⚡️ライブ中にアクシデント発生⚡️ | ⚡️Something went wrong mid-show⚡️ |
| message | ですが、ご安心ください！<br>エンジニアチームがすぐに原因調査を行います。<br>再発防止のため、メールで簡単に状況を教えてもらえると非常に助かります🙇‍♀️ | But don't worry!<br>Our engineering team will look into it right away.<br>To help keep it from happening again, a quick email about what happened would help us a lot 🙇‍♀️ |

#### Scenario: English labels

- **WHEN** the error banner opens for a fan using English
- **THEN** the title, the message and the button labels are in English

### Requirement: Error banner offers reload, close and an email report
A captured error SHALL open an error banner over the page, except a repeat that "One error opens the banner once" holds back. The banner SHALL offer, in this order, メールで状況を伝える (Tell us what happened by email) as its primary button, ページを読み込み直す (Reload page) and 閉じる (Close). Once the fan has tapped メールで状況を伝える, the banner SHALL also show the contact address, for a fan whose device opens no mail app. The banner SHALL NOT link to GitHub or any other public tracker.

#### Scenario: Error banner renders with error details
- **WHEN** an error is captured that is not such a repeat
- **THEN** an error banner SHALL cover part of the current page
- **AND** the banner SHALL display a user-friendly error message
- **AND** the banner SHALL NOT display the Error ID
- **AND** the banner SHALL provide the buttons メールで状況を伝える, ページを読み込み直す and 閉じる, in that order

#### Scenario: Error banner buttons are interactive
- **WHEN** the error banner is open
- **THEN** each of its buttons SHALL respond to a tap and to a click

#### Scenario: Address shown for a device without a mail app
- **WHEN** the fan taps メールで状況を伝える
- **THEN** the banner shows メールが開かない場合は、support@liverty-music.app までご連絡ください。 below the button
- **AND** before the first tap the banner does not show it

#### Scenario: Email report opens a pre-filled message
- **WHEN** the fan taps メールで状況を伝える
- **THEN** the fan's mail app opens a message to `support@liverty-music.app`, the support address the terms of service publish, in the same tab
- **AND** the subject SHALL be アプリがうまく動きませんでした（お問い合わせ番号：<Error ID>）
- **AND** the body SHALL start with the hint そのとき何をしていたか、ひとことお願いします。 and the example 例：ライブの詳細を開こうとした, followed by blank lines for the fan's text
- **AND** below a `---` line and ここから下は、そのまま送ってください。, the body SHALL list お問い合わせ番号, 日時 (the time the error was captured, in the fan's time zone) and 画面 (the route path, without its query string)
- **AND** a second tap within 60 seconds SHALL NOT open another message and SHALL show もう一度メールを開くには、少し待ってください。

#### Scenario: Not-sent email carries the investigation details
- **WHEN** the fan taps メールで状況を伝える on the banner of an error that was not reported to the team
- **THEN** the body SHALL also contain a block titled 調査用の情報 with the error message, redacted and cut to 200 characters, and the trace ID of the failing request when there is one

#### Scenario: Sent email carries no technical details
- **WHEN** the fan taps メールで状況を伝える on the banner of an error that was reported to the team
- **THEN** the body SHALL NOT contain the error message, the stack or the trace ID

### Requirement: Every captured error is reported to the team
Every error the app captures SHALL be sent as an error report to the error-reporting service of the app's usage analytics, with analytics on or off, unless the error came from a browser extension. Failing to send a report SHALL NOT throw and SHALL NOT stop the banner from opening.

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

### Requirement: One error opens the banner once
Close SHALL close the banner. An error with the same message and source as the open banner's SHALL leave the banner as it is, and one whose banner the fan closed less than 60 seconds ago SHALL NOT reopen it. Such a repeat is still reported to the team.

#### Scenario: User dismisses error
- **WHEN** the fan taps 閉じる on the error banner
- **THEN** the banner SHALL close

#### Scenario: Same error does not reopen a closed banner
- **WHEN** the fan closed the banner for an error, and an error with the same message and source is captured again within 60 seconds
- **THEN** the error SHALL be reported to the team
- **AND** the banner SHALL stay closed

#### Scenario: Same error does not replace the open banner
- **WHEN** the banner is open for an error and an error with the same message and source is captured again
- **THEN** the banner SHALL keep the first error, so its report email carries the first error's Error ID

### Requirement: The report email opens in any mail app and holds no token
The report email SHALL stay short enough for a mail app that limits the length of a `mailto:` link, SHALL show spaces as spaces, and SHALL hold no authentication token or JWT.

#### Scenario: Report email link is constructed correctly
- **WHEN** the fan taps メールで状況を伝える for an unreported error whose message is 10,000 characters long
- **THEN** the app SHALL open a `mailto:` link to `support@liverty-music.app` of at most 2,000 characters
- **AND** its subject SHALL contain the Error ID
- **AND** spaces in the subject and body SHALL be encoded as `%20`, not `+`

#### Scenario: Sanitize redacts sensitive tokens
- **WHEN** the report email is built for an unreported error whose message contains a Bearer token or a JWT string
- **THEN** the email SHALL redact those tokens

### Requirement: A failed navigation leaves the fan on the last screen
When a screen fails to open, the app SHALL keep the fan on the screen shown before, and capture the error with the source "navigation error", so the error banner opens as for any captured error. An address that matches no screen SHALL show a 404 page that links to the Timetable.

#### Scenario: A screen fails to open
- **WHEN** a fan on one screen opens another that fails while loading, for the first time
- **THEN** the first screen SHALL stay displayed with its own header
- **AND** the error banner SHALL open

#### Scenario: 404 fallback route
- **WHEN** a fan opens an address that matches no screen
- **THEN** a page saying 404 SHALL be displayed
- **AND** it SHALL link to the Timetable
