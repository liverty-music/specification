# Post Signup Dialog

## Purpose

Consolidates notification permission and PWA install prompts into a single dialog shown after the first successful signup, providing a streamlined post-authentication experience.

## Requirements

### Requirement: Dialog reliably opens when active is true at creation time
The post-signup dialog SHALL reliably open when `active` is bound to `true` at component creation time, not only when `active` transitions from `false` to `true` after the component is attached.

#### Scenario: Timetable sets showPostSignupDialog in loading() before attach
- **WHEN** `TimetableRoute.loading()` sets `showPostSignupDialog = true`
- **AND** the post-signup dialog receives `active = true` during its `binding` phase
- **THEN** `activeChanged()` SHALL set `isOpen = true`
- **AND** the inner `<bottom-sheet>` SHALL open successfully (via its attached-lifecycle fallback)
- **AND** the dialog SHALL be visible to the user with its full content

### Requirement: Dialog title and aria-label use i18n bindings
All user-visible strings in the post-signup dialog SHALL come from the translation resources of the active locale. No display string is fixed in the markup.

#### Scenario: Title renders in Japanese locale
- **WHEN** the notification step is displayed after a sign-up started anywhere other than a concert sheet's ticket sale notification button
- **AND** the active locale is `ja`
- **THEN** the title SHALL read 「新着ライブをいち早くお知らせ」

#### Scenario: Title renders in active locale
- **WHEN** the notification step is displayed
- **AND** the active locale is `en`
- **THEN** the title SHALL be the English equivalent of the Japanese title

#### Scenario: aria-label follows active locale
- **WHEN** the post-signup dialog is displayed
- **AND** the active locale is `en`
- **THEN** the dialog's accessible name SHALL be the English text of the current step's heading

#### Scenario: Translation key parity
- **WHEN** a string of the post-signup dialog exists in the Japanese translation resource
- **THEN** the same string SHALL exist in the English translation resource

### Requirement: Celebration Precedes Post-Signup Dialog

On the post-signup Timetable redirect, the full (confetti) celebration overlay SHALL be shown before the post-signup dialog, except after a sign-up started from a concert sheet's ticket sale notification button ("Sign-up from the ticket sale notification button").

#### Scenario: Region selection still precedes both

- **WHEN** a newly signed-up user is redirected to the timetable
- **AND** the user has no home area yet
- **THEN** the system SHALL resolve the home-area selection first
- **AND** only then evaluate the celebration overlay, followed by the post-signup dialog on dismissal

### Requirement: Dismissing the celebration opens the post-signup dialog when it has a step

On the post-signup Timetable redirect, when the celebration overlay is dismissed, the post-signup dialog SHALL open if it has at least one step to show, sequencing the emotional payoff ahead of the setup actions; when it has no step to show, nothing opens after the celebration.

#### Scenario: Dialog opens after celebration dismissal

- **WHEN** a newly signed-up user is redirected to the timetable
- **AND** the full celebration overlay (per the celebration overlay "Two-Tier Celebration Overlay") is shown
- **AND** the post-signup dialog has at least one step to show
- **THEN** the system SHALL NOT display the post-signup dialog while the celebration overlay is visible
- **AND** the system SHALL display the post-signup dialog once the celebration overlay is dismissed

### Requirement: Sign-up from a concert page skips the celebration and the dialog

A sign-up that the fan started on a Concert page SHALL NOT show the celebration overlay or the post-signup dialog, neither on the Concert page the fan returns to nor later on the Timetable. A sign-up started anywhere else SHALL keep showing them as the other requirements of this surface state.

#### Scenario: Guest signs up while buying

- **WHEN** a guest starts sign-up on a Concert page, completes it and later opens the Timetable
- **THEN** neither the celebration overlay nor the post-signup dialog is shown

#### Scenario: Sign-up from the landing page

- **WHEN** a guest starts sign-up from the Welcome page and completes it
- **THEN** the celebration overlay and then the post-signup dialog are shown on the Timetable

### Requirement: Post-signup dialog asks one thing per step

The system SHALL display a dialog after the first successful **sign-up** that asks for at most one thing per step: first to turn on notifications, then to add the app to the home screen. Each step SHALL show exactly one primary action and a 「あとで」 text action that moves on. A step whose question is already answered on this device SHALL be skipped, and when no step remains the dialog SHALL NOT open.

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

### Requirement: The flow the user initiated decides whether a callback is a first sign-up

Whether an authenticated callback is treated as a first sign-up SHALL be determined by the **flow the user initiated** — the sign-up flow versus the sign-in flow — carried as a signal that round-trips through the authorization request and back to the auth-callback.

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

### Requirement: An empty local cache alone does not make a callback a first sign-up

Whether an authenticated callback is treated as a first sign-up SHALL NOT be inferred solely from the absence of a locally cached user identifier, because a returning user can arrive with an empty local cache (new browser or device, cleared storage, or a prior guest session that never cached an identifier) and MUST NOT be treated as a new sign-up.

#### Scenario: Sign-in with an empty local cache does not trigger the dialog

- **WHEN** the auth-callback route completes an authenticated callback whose originating flow is the **sign-in** flow
- **AND** no user identifier is cached locally (e.g. a new browser/device, cleared storage, or a prior guest session)
- **THEN** the system SHALL NOT schedule the post-signup celebration and dialog
- **AND** the user SHALL be navigated to `/timetable` without a first-run payoff

### Requirement: Notification step says the search has started

Except after a sign-up started from a concert sheet's ticket sale notification button ("Sign-up from the ticket sale notification button"), the notification step SHALL show the title 「新着ライブをいち早くお知らせ」, the body 「フォロー中の{{count}}組のライブを探し始めました。見つかったら通知で届けます。」 where count is the number of artists the fan follows (when the fan follows none, the body is 「新しいライブが見つかったら、通知で届けます。」), the primary action 「通知をオンにする」 and the text action 「あとで」.

#### Scenario: Fan follows five artists

- **WHEN** the notification step opens for a fan who follows 5 artists
- **THEN** the body SHALL read 「フォロー中の5組のライブを探し始めました。見つかったら通知で届けます。」

#### Scenario: Fan follows no artist

- **WHEN** the notification step opens for a fan who follows no artist
- **THEN** the body SHALL read 「新しいライブが見つかったら、通知で届けます。」

### Requirement: The notification step opens the browser permission prompt and reports the result

Tapping 「通知をオンにする」 on the notification step SHALL open the browser permission prompt immediately, as a direct result of the tap. When the fan allows, the fan's browser SHALL be registered for push and the dialog moves on; when the fan blocks or the registration fails, the step SHALL say so in one line, telling the fan that it can be changed later in Settings, and the dialog moves on when the fan taps 「次へ」.

#### Scenario: Fan allows notifications

- **WHEN** the fan taps 「通知をオンにする」 and allows in the browser prompt
- **THEN** the fan's browser SHALL be registered for push
- **AND** the Settings notification toggle SHALL show on afterwards
- **AND** the dialog SHALL move to the next step, or close when none remains

#### Scenario: Fan blocks notifications

- **WHEN** the fan taps 「通知をオンにする」 and blocks in the browser prompt
- **THEN** the step SHALL show one line saying notifications are blocked and can be changed later in Settings
- **AND** tapping 「次へ」 SHALL move to the next step, or close the dialog when none remains

### Requirement: Install step asks for one thing

The install step SHALL be shown only when the browser can install the app and the app is not installed. It SHALL say what the fan gains, not name the task: the app icon, the title 「ワンタップでタイムテーブルへ」, the body 「ホーム画面に置いておけば、アプリのようにすぐ開けます。」, the primary action 「ホーム画面に置く」 and the text action 「あとで」.

#### Scenario: App already installed

- **WHEN** the dialog runs and the app is already installed
- **THEN** the install step SHALL NOT be shown

### Requirement: The install step's primary action installs the app

「ホーム画面に置く」 on the install step SHALL install as home-screen-install "Installing by platform" describes: it opens the browser's own install prompt when the browser has offered one, and otherwise closes the dialog and opens the 開演準備 guide. If the browser's own install prompt becomes available while the install step is open, 「ホーム画面に置く」 SHALL open it from then on.

#### Scenario: Browser offers an install prompt

- **WHEN** the install step is shown and the browser offers its own install prompt
- **AND** the fan taps 「ホーム画面に置く」
- **THEN** the browser's install prompt SHALL open
- **AND** the dialog SHALL close after the prompt is answered

#### Scenario: No install prompt available

- **WHEN** the install step is shown and the browser offers no install prompt
- **AND** the fan taps 「ホーム画面に置く」
- **THEN** the dialog SHALL close and the 開演準備 guide SHALL open at its first step

### Requirement: iOS and iPadOS show the add-to-home-screen steps instead

On iOS and iPadOS when the app is not installed, the dialog SHALL show a single step instead of both steps, because notifications there work only for an app added to the home screen. 「ホーム画面に追加」 on that step SHALL close the dialog and open the 開演準備 guide (home-screen-install), which walks the fan through the steps done in the browser. The step SHALL NOT show a 「通知をオンにする」 action.

#### Scenario: iPhone with the app installed

- **WHEN** the dialog opens in the app launched from the iPhone home screen
- **THEN** the dialog SHALL show the notification step as on other platforms

### Requirement: The single step on iOS and iPadOS says that adding the app enables notifications

On iOS and iPadOS when the app is not installed, the dialog's single step SHALL show the title 「新着ライブをいち早くお知らせ」, the body 「iPhone では、ホーム画面に追加すると通知を受け取れます。」, the primary action 「ホーム画面に追加」 and the text action 「あとで」.

#### Scenario: iPhone without the app installed

- **WHEN** the dialog opens on an iPhone in Safari and the app is not on the home screen
- **THEN** the dialog SHALL show the title, the body, 「ホーム画面に追加」 and 「あとで」
- **AND** no 「通知をオンにする」 action SHALL be shown
- **AND** tapping 「ホーム画面に追加」 SHALL close the dialog and open the 開演準備 guide

### Requirement: Sign-up from the ticket sale notification button

After a sign-up that a guest started with a concert sheet's ticket sale notification button, the Timetable SHALL open that concert's detail sheet and SHALL NOT show the celebration overlay. The post-signup dialog SHALL open once the fan closes that sheet, when it has at least one step to show.

#### Scenario: Back from sign-up
- **WHEN** a guest presses 「🔔 チケット販売の通知を受け取る」, chooses Sign Up and completes sign-up on a browser whose notification permission is undecided
- **THEN** the concert's detail sheet is open, no celebration overlay is shown and the post-signup dialog is not open

#### Scenario: Notifications already allowed
- **WHEN** the fan's notification permission was already granted and the app is installed
- **THEN** closing the concert's detail sheet opens nothing

### Requirement: The dialog's steps after a sign-up from the ticket sale notification button

After a sign-up that a guest started with a concert sheet's ticket sale notification button, the post-signup dialog's notification step SHALL show the title 「あとはプッシュ通知をオンにするだけ！」 (EN "Just turn on push notifications!"), no body, the primary action 「通知をオンにする」 and the text action 「あとで」, and SHALL behave as the notification step does otherwise when the fan allows or blocks. The install step SHALL follow as it does otherwise.

#### Scenario: Closing the sheet
- **WHEN** that fan closes the concert's detail sheet
- **THEN** the post-signup dialog opens on its notification step, titled 「あとはプッシュ通知をオンにするだけ！」 with no body

### Requirement: The post-signup sequence survives closing the app

The one-shot marker that schedules the celebration and the post-signup dialog after a sign-up SHALL be spent when the dialog opens, not when the celebration appears or when the Timetable waits for the concert sheet. A fan who closes the app, or leaves the Timetable, before the dialog has opened SHALL get the sequence on their next visit to the Timetable.

#### Scenario: App closed during the celebration

- **WHEN** a newly signed-up fan sees the celebration overlay and closes the app before dismissing it
- **AND** later opens the Timetable again
- **THEN** the celebration overlay is shown again
- **AND** the post-signup dialog opens once it is dismissed, and the marker is spent only then

#### Scenario: App closed before the concert sheet closes

- **WHEN** a fan who signed up from a concert sheet's ticket sale notification button closes the app while that sheet is still open
- **AND** later opens the Timetable again
- **THEN** the post-signup dialog opens as soon as the Timetable shows no concert detail sheet, with its notification step, and the marker is spent only then

### Requirement: A sequence with nothing to ask also spends the marker

The one-shot marker that schedules the celebration and the post-signup dialog after a sign-up SHALL also be spent when the sequence reaches its end with nothing to ask ("Nothing left to ask"), so that the celebration does not repeat on every visit.

#### Scenario: Nothing left to ask after the celebration

- **WHEN** a newly signed-up fan dismisses the celebration overlay and the post-signup dialog has no step to show
- **THEN** the dialog does not open
- **AND** the marker is spent, so the celebration is not shown again on later Timetable visits
