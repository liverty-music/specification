## REMOVED Requirements

### Requirement: Dialog reliably opens when active is true at creation time
**Reason**: It described a binding and a lifecycle hook.
**Migration**: When the dialog opens is stated by "Dismissing the celebration opens the post-signup dialog when it has a step" and "The post-signup sequence survives closing the app".

### Requirement: Dialog title and aria-label use i18n bindings
**Reason**: It was about template bindings.
**Migration**: "The post-signup dialog speaks the fan's language".

### Requirement: A sequence with nothing to ask also spends the marker
**Reason**: It described a marker in storage.
**Migration**: "The post-signup sequence survives closing the app".

## ADDED Requirements

### Requirement: The post-signup dialog speaks the fan's language

Every word of the post-signup dialog, its accessible name included, SHALL be in the language the app is shown in, Japanese or English.

#### Scenario: Title renders in Japanese locale

- **WHEN** the notification step is shown in Japanese, after a sign-up that did not start from a concert sheet's ticket sale notification button
- **THEN** the title reads 「新着ライブをいち早くお知らせ」

#### Scenario: Title renders in active locale

- **WHEN** the notification step is shown in English
- **THEN** the title is the English equivalent of the Japanese title

#### Scenario: The dialog's name follows the language

- **WHEN** the dialog is shown in English
- **THEN** its accessible name is the English heading of the current step

#### Scenario: Every line exists in both languages

- **WHEN** the dialog has a line in Japanese
- **THEN** it has the same line in English

## MODIFIED Requirements

### Requirement: Post-signup dialog asks one thing per step

The fan app SHALL display a dialog after the first successful **sign-up** that asks for at most one thing per step: first to turn on notifications, then to add the app to the home screen. Each step SHALL show exactly one primary action and a 「あとで」 text action that moves on. A step whose question is already answered on this device SHALL be skipped, and when no step remains the dialog SHALL NOT open.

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

#### Scenario: Dialog not shown on subsequent logins

- **WHEN** a returning fan finishes signing in
- **AND** the post-signup dialog was already scheduled on this device
- **THEN** the system SHALL NOT show the post-signup dialog

### Requirement: The flow the user initiated decides whether a callback is a first sign-up

A fan who comes back from the sign-in page SHALL be treated as signing up for the first time only when they chose to sign up, not to sign in, and no account existed for them before. Which of the two the fan chose SHALL be carried to the sign-in page and back, not guessed from what the device holds.

#### Scenario: Dialog shown after first signup

- **WHEN** a fan who chose to sign up comes back signed in, with an account made just now
- **AND** the post-signup dialog has never been scheduled on this device
- **THEN** the celebration and the dialog are owed to the fan
- **AND** the Timetable opens
- **AND** the Timetable SHALL show the celebration and then the dialog, except after a sign-up started from a concert sheet's ticket sale notification button, where "Sign-up from the ticket sale notification button" applies

#### Scenario: Sign Up chosen with an existing account

- **WHEN** a fan who already has an account chooses Sign Up and comes back signed in
- **THEN** no celebration and no post-signup dialog is shown

### Requirement: An empty local cache alone does not make a callback a first sign-up

A device that holds nothing about the fan SHALL NOT make a sign-in count as a first sign-up: a returning fan can arrive on a new phone or browser, after clearing its storage, or after browsing as a guest.

#### Scenario: Sign-in with an empty local cache does not trigger the dialog

- **WHEN** a fan who chose to sign in comes back signed in
- **AND** the device holds nothing about them (a new browser or device, cleared storage, or a guest session before)
- **THEN** no celebration and no post-signup dialog is owed
- **AND** the Timetable opens without them

### Requirement: The post-signup sequence survives closing the app

After a first sign-up, the celebration and the post-signup dialog SHALL stay owed on the device until the dialog opens, or until the sequence ends with nothing to ask. A fan who closes the app or leaves the Timetable before that SHALL get them on the next visit to the Timetable; a fan who has had them SHALL NOT get them again.

#### Scenario: App closed during the celebration

- **WHEN** a newly signed-up fan sees the celebration overlay and closes the app before dismissing it
- **AND** later opens the Timetable again
- **THEN** the celebration overlay is shown again
- **AND** the post-signup dialog opens once it is dismissed, and they are not shown again after that

#### Scenario: App closed before the concert sheet closes

- **WHEN** a fan who signed up from a concert sheet's ticket sale notification button closes the app while that sheet is still open
- **AND** later opens the Timetable again
- **THEN** the post-signup dialog opens as soon as the Timetable shows no concert detail sheet, with its notification step, and they are not shown again after that

#### Scenario: Nothing left to ask after the celebration

- **WHEN** a newly signed-up fan dismisses the celebration overlay and the post-signup dialog has no step to show
- **THEN** the dialog does not open
- **AND** the celebration is not shown again on later visits to the Timetable
