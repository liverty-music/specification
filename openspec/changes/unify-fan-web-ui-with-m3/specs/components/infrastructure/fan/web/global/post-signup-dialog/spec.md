## MODIFIED Requirements

### Requirement: Post-signup dialog asks one thing per step

The system SHALL display a dialog after the first successful **sign-up** that asks for at most one thing per step: first to turn on notifications, then to add the app to the home screen. Each step SHALL show exactly one primary action and a 「あとで」 text action that moves on. A step whose question is already answered on this device SHALL be skipped, and when no step remains the dialog SHALL NOT open.

Whether an authenticated callback is treated as a first sign-up SHALL be determined by the **flow the user initiated** — the sign-up flow versus the sign-in flow — carried as a signal that round-trips through the authorization request and back to the auth-callback. It SHALL NOT be inferred solely from the absence of a locally cached user identifier, because a returning user can arrive with an empty local cache (new browser or device, cleared storage, or a prior guest session that never cached an identifier) and MUST NOT be treated as a new sign-up.

#### Scenario: Dialog shown after first signup

- **WHEN** the auth-callback route completes an authenticated callback whose originating flow is the **sign-up** flow
- **AND** the post-signup dialog has never been scheduled on this device
- **THEN** the system SHALL schedule the post-signup celebration and dialog
- **AND** the system SHALL navigate to `/timetable`
- **AND** the Timetable SHALL show the celebration and then the dialog, except after a sign-up started from a concert sheet's ticket sale notification button, where "Sign-up from the ticket sale notification button" applies

#### Scenario: Dialog not shown on subsequent logins

- **WHEN** the auth-callback route completes for a returning user
- **AND** the post-signup dialog was already scheduled on this device
- **THEN** the system SHALL NOT show the post-signup dialog

#### Scenario: Sign-in with an empty local cache does not trigger the dialog

- **WHEN** the auth-callback route completes an authenticated callback whose originating flow is the **sign-in** flow
- **AND** no user identifier is cached locally (e.g. a new browser/device, cleared storage, or a prior guest session)
- **THEN** the system SHALL NOT schedule the post-signup celebration and dialog
- **AND** the user SHALL be navigated to `/timetable` without a first-run payoff

#### Scenario: Both steps in order

- **WHEN** the dialog opens on a browser where notification permission is not yet decided and the app can be installed but is not installed
- **THEN** the dialog SHALL first show the notification step
- **AND** after the fan taps 「通知をオンにする」 or 「あとで」, the dialog SHALL show the install step
- **AND** after the fan taps 「ホーム画面に置く」 or 「あとで」 on the install step, the dialog SHALL close

#### Scenario: Notification already decided

- **WHEN** the dialog opens and notification permission is already granted or blocked
- **THEN** the notification step SHALL be skipped

#### Scenario: Nothing left to ask

- **WHEN** notification permission is already decided and the app is installed or cannot be installed
- **THEN** the dialog SHALL NOT open after the celebration

### Requirement: Install step asks for one thing

The install step SHALL be shown only when the browser can install the app and the app is not installed. It SHALL say what the fan gains, not name the task: the app icon, the title 「ワンタップでタイムテーブルへ」, the body 「ホーム画面に置いておけば、アプリのようにすぐ開けます。」, the primary action 「ホーム画面に置く」 and the text action 「あとで」. 「ホーム画面に置く」 SHALL install as home-screen-install "Installing by platform" describes: it opens the browser's own install prompt when the browser has offered one, and otherwise closes the dialog and opens the 開演準備 guide. If the browser's own install prompt becomes available while the step is open, 「ホーム画面に置く」 SHALL open it from then on.

#### Scenario: Browser offers an install prompt

- **WHEN** the install step is shown and the browser offers its own install prompt
- **AND** the fan taps 「ホーム画面に置く」
- **THEN** the browser's install prompt SHALL open
- **AND** the dialog SHALL close after the prompt is answered

#### Scenario: No install prompt available

- **WHEN** the install step is shown and the browser offers no install prompt
- **AND** the fan taps 「ホーム画面に置く」
- **THEN** the dialog SHALL close and the 開演準備 guide SHALL open at its first step

#### Scenario: App already installed

- **WHEN** the dialog runs and the app is already installed
- **THEN** the install step SHALL NOT be shown

### Requirement: iOS and iPadOS show the add-to-home-screen steps instead

On iOS and iPadOS when the app is not installed, the dialog SHALL show a single step instead of both steps, because notifications there work only for an app added to the home screen. The step SHALL show the title 「新着ライブをいち早くお知らせ」, the body 「iPhone では、ホーム画面に追加すると通知を受け取れます。」, the primary action 「ホーム画面に追加」 and the text action 「あとで」. 「ホーム画面に追加」 SHALL close the dialog and open the 開演準備 guide (home-screen-install), which walks the fan through the steps done in the browser. It SHALL NOT show a 「通知をオンにする」 action.

#### Scenario: iPhone without the app installed

- **WHEN** the dialog opens on an iPhone in Safari and the app is not on the home screen
- **THEN** the dialog SHALL show the title, the body, 「ホーム画面に追加」 and 「あとで」
- **AND** no 「通知をオンにする」 action SHALL be shown
- **AND** tapping 「ホーム画面に追加」 SHALL close the dialog and open the 開演準備 guide

#### Scenario: iPhone with the app installed

- **WHEN** the dialog opens in the app launched from the iPhone home screen
- **THEN** the dialog SHALL show the notification step as on other platforms
