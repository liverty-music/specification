# Spec Delta

## MODIFIED Requirements

### Requirement: Error banner offers reload, close and an email report
The system SHALL display an error banner in the root component (`my-app`) when `ErrorBoundaryService.currentError` is set. The banner SHALL offer, in this order, メールで状況を伝える (Tell us what happened by email) as its primary button, ページを読み込み直す (Reload page) and 閉じる (Close). Once the fan has tapped メールで状況を伝える, the banner SHALL also show the contact address, for a fan whose device opens no mail app. The banner SHALL NOT link to GitHub or any other public tracker.

#### Scenario: Error banner renders with error details
- **WHEN** `ErrorBoundaryService.currentError` is not null
- **THEN** the root component SHALL display an error banner overlaying the current page content
- **AND** the banner SHALL display a user-friendly error message
- **AND** the banner SHALL NOT display the Error ID
- **AND** the banner SHALL provide the buttons メールで状況を伝える, ページを読み込み直す and 閉じる, in that order

#### Scenario: Error banner buttons are interactive
- **WHEN** the error banner dialog is displayed via `showModal()`
- **THEN** all buttons within the dialog SHALL respond to click and tap events
- **AND** the dialog element SHALL override the inherited `pointer-events: none` from the parent `<error-banner>` custom element with `pointer-events: auto`
- **AND** the `::backdrop` pseudo-element SHALL NOT block pointer events from reaching the dialog content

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

### Requirement: Error boundary service captures errors and builds the report email
The `ErrorBoundaryService` SHALL capture application errors, maintain a capped history, track steps, and build the report email.

#### Scenario: Capture error adds to history
- **WHEN** `captureError` is called with an error
- **THEN** the error SHALL be added to the history and set as `currentError`

#### Scenario: History is capped
- **WHEN** the error history exceeds the maximum size
- **THEN** the oldest entry SHALL be removed

#### Scenario: Sanitize redacts sensitive tokens
- **WHEN** the report email is built for an unreported error whose message contains a Bearer token or a JWT string
- **THEN** the email SHALL redact those tokens

#### Scenario: Report email link is constructed correctly
- **WHEN** the report email link is built for an unreported error whose message is 10,000 characters long
- **THEN** it SHALL be a `mailto:` link to `support@liverty-music.app` of at most 2,000 characters
- **AND** its subject SHALL contain the Error ID
- **AND** spaces in the subject and body SHALL be encoded as `%20`, not `+`

#### Scenario: Dismiss clears current error
- **WHEN** `dismiss` is called
- **THEN** `currentError` SHALL be set to `null`
