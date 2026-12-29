# Spec Delta

## ADDED Requirements

### Requirement: An entry script that throws surfaces the static error page
When the entry script (the script the page names to start the app) is loaded but throws while it runs, or the browser cannot parse it, the app SHALL show the static error page of "Bootstrap failures SHALL surface a static error page", with the error's type as the failure category. The app SHALL NOT reload itself for it, because the same script would throw again.

#### Scenario: The entry script throws
- **WHEN** the entry script is loaded and throws a TypeError before the app starts
- **THEN** the error page says アプリを起動できませんでした and offers a button that reloads the page
- **AND** the app does not reload by itself

#### Scenario: The browser cannot parse the entry script
- **WHEN** the entry script uses syntax the browser does not know
- **THEN** the error page says アプリを起動できませんでした and offers a button that reloads the page

### Requirement: A failed start is reported to the team
When the app shows the static error page, it SHALL send one error report, whether the fan has analytics on or off. Sending it SHALL need no further file of the app, and a report that cannot be sent SHALL leave the error page as it is. While the app reloads itself for a file that could not be loaded, it SHALL show no error page and send no report. An app whose configuration names no error-reporting service (a local build) SHALL send nothing.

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
- **THEN** one error report is sent

#### Scenario: A reload repairs the start
- **WHEN** a file the app needs to start cannot be loaded, and the app's own reload loads it
- **THEN** the app starts and no error report is sent

#### Scenario: Analytics off
- **WHEN** a fan who turned analytics off in Settings opens the app and it fails to start
- **THEN** one error report is sent, with the same content as with analytics on

#### Scenario: The report cannot be sent
- **WHEN** the app fails to start and the error-reporting service does not answer
- **THEN** the error page is shown with its reload button

### Requirement: The report of a failed start says what failed and identifies nobody
The report SHALL carry the error's type, message and stack, its source ("entry script error" or "bootstrap error", which is every later failure), the app's release, whether the app runs installed or in a browser tab, and the current address under the query rule for error reports of `components/infrastructure/fan/web/global/analytics`. Tokens SHALL be redacted as in every error report. It SHALL carry no ID of the fan or the device, and the app SHALL store nothing for it.

#### Scenario: Report of a released app
- **WHEN** release v1.216.0 fails to start in a browser tab because its entry script cannot be loaded
- **THEN** the report states the source "entry script error", release v1.216.0 and that the app runs in a browser tab

#### Scenario: Address with a referral code
- **WHEN** the app fails to start on `/welcome?from=push&ref=member-a&code=secret`
- **THEN** the report's address is `/welcome?from=push` on the app's origin, the report states that a `ref` key was present, and it contains neither `member-a` nor `secret`

#### Scenario: Two failed starts of one device
- **WHEN** the app fails to start, the fan taps the reload button and it fails again
- **THEN** two reports are sent, and they have no ID in common
