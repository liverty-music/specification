## MODIFIED Requirements

### Requirement: The permission answer is reported

After the fan answers the browser's push-permission request, the fan app SHALL send one usage analytics event with the answer (granted, denied, or dismissed without an answer) and where the request started: the hype snack on My Artists (the notification prompt), the concert sheet, the post-signup sheet, the sheet after the first launch from the home screen, Settings, or checkout.

#### Scenario: Fan denies
- **WHEN** the fan presses 「オンにする」 on the push offer and then blocks notifications in the browser's request
- **THEN** one event is sent with the answer denied and the notification prompt as its start

#### Scenario: Fan allows from the concert sheet
- **WHEN** the fan presses the push offer next to the push line of the ticket section and allows notifications in the browser's request
- **THEN** one event is sent with the answer granted and the concert sheet as its start

### Requirement: Where the push offer appears

The push offer SHALL appear only in these places: the first step of the post-signup sheet (stated by the post-signup dialog surface), the sheet after the first launch from the home screen (stated by home-screen-install), the hype snack on My Artists (stated by the My Artists screen), next to the push line of the ticket section and of the out-of-range notice in the concert sheet (stated by the concert sheet surface), and the checkout's completion screen (stated by the checkout screen). No other screen or surface SHALL show a push offer; the push toggle in Settings stays available at all times.

#### Scenario: Offer after sign-up

- **WHEN** a fan completes sign-up and closes the celebration
- **THEN** the post-signup sheet's first step offers push notifications

#### Scenario: Offer after a hype change

- **WHEN** an eligible signed-in fan saves a hype change on My Artists
- **THEN** the hype snack offers push notifications

#### Scenario: Offer in the ticket section

- **WHEN** an eligible signed-in fan opens the concert sheet of an event they track
- **THEN** the push line of the ticket section offers push notifications

#### Scenario: No offer on other screens

- **WHEN** an eligible fan uses Discovery, the Timetable outside the concert sheet, Tickets or a Concert page
- **THEN** no push offer appears

#### Scenario: Offer after the first launch from the home screen

- **WHEN** an eligible fan opens the app from the home screen for the first time and closes the celebration
- **THEN** the sheet that follows offers push notifications

### Requirement: Push offer eligibility

The push offer SHALL be shown only to a signed-in fan whose browser can receive push notifications and whose browser notification permission is undecided, or allowed while this browser is not registered for push; for the latter, pressing the offer SHALL register this browser without opening the browser's permission prompt. On iOS and iPadOS, the browser can receive push notifications only when the app was added to the home screen and opened from there. A guest SHALL never see a push offer. Where a signed-in fan whose push is off is not eligible, the place of the offer SHALL show another action instead: on iOS and iPadOS without the app on the home screen, the action 「ホーム画面に追加」 / "Add to home screen", which opens the 開演準備 guide (home-screen-install); where the browser blocked notifications or cannot receive them otherwise, the action 「設定」, which opens Settings, where the fan is told how to turn notifications on.

#### Scenario: Guest

- **WHEN** a guest saves a hype change on My Artists
- **THEN** no push offer appears

#### Scenario: Permission already granted

- **WHEN** a signed-in fan whose browser already allows notifications and is registered for push saves a hype change
- **THEN** no push offer appears

#### Scenario: Permission granted but this browser not registered

- **WHEN** a signed-in fan whose browser allows notifications but is not registered for push saves a hype change and presses the offer in the hype snack
- **THEN** this browser is registered for push without a browser prompt, and new concerts that match the fan's hype levels reach it

#### Scenario: Permission blocked

- **WHEN** a signed-in fan whose browser blocked notifications saves a hype change
- **THEN** no push offer appears and the hype snack's action is 「設定」

#### Scenario: iOS Safari without the app on the home screen

- **WHEN** a signed-in fan uses the app in iOS Safari without adding it to the home screen and saves a hype change
- **THEN** no push offer appears and the hype snack's action is 「ホーム画面に追加」, which opens the 開演準備 guide
