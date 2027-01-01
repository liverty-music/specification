# Spec Delta

## ADDED Requirements

### Requirement: Installing is offered outside the tab pages and Settings

Installing SHALL also be offered in:

- on iOS and iPadOS, the place of a push offer, because push there reaches only an app opened from the home screen (notification-prompt);
- the checkout's completion screen (route/checkout, "Outcome of placing the order").

#### Scenario: Push offer on iPhone
- **WHEN** a signed-in fan in iOS Safari without the app on the home screen saves a hype change on My Artists
- **THEN** the hype snack's action is 「ホーム画面に追加」, which opens the 開演準備 guide

## MODIFIED Requirements

### Requirement: Where installing is offered

Installing SHALL be offered only in the places that "Installing is offered on the tab pages and in Settings" and "Installing is offered outside the tab pages and Settings" list, each to a fan who is offered installing. No surface SHALL be fixed to the bottom of the screen to offer installing, and no other screen SHALL offer it.

#### Scenario: Nothing at the bottom of the screen
- **WHEN** a fan who is offered installing scrolls any screen
- **THEN** no install offer stays fixed above the navigation bar

### Requirement: Install-prompt listener registers before routing

The install-prompt event listener for `beforeinstallprompt` SHALL be registered before any route navigation begins, so that the event is not missed during the OIDC auth-callback page load.

#### Scenario: Listener registered before auth-callback navigation

- **WHEN** the application boots and the app shell activates
- **THEN** install-prompt handling SHALL be initialized as part of app shell activation
- **AND** the `beforeinstallprompt` event listener SHALL be registered before any route transition begins
- **AND** any `beforeinstallprompt` event fired during the `/auth/callback` route SHALL be captured

#### Scenario: Install row shows native button when prompt captured during auth-callback

- **WHEN** Chrome fires `beforeinstallprompt` during the `/auth/callback` page load
- **AND** the user completes sign-up and reaches the timetable
- **THEN** the captured install prompt SHALL be available to show
- **AND** the install quest ticket's 「Install」 SHALL open the native install prompt

### Requirement: Installing is offered on the tab pages and in Settings

A fan who is offered installing SHALL find the offer in:

- the install quest ticket on the Timetable (quest-ticket);
- the install card at the top of the My Artists list (prompt-card);
- the 「ホーム画面に追加」 / "Add to home screen" row in Settings (route/settings);
- the 「ホーム画面に追加」 / "Add to home screen" item of the action menu on the tab pages (action-menu).

#### Scenario: The places on Android
- **WHEN** a signed-in fan on Chrome for Android who is offered installing opens the Timetable, then its action menu, then Settings
- **THEN** the Timetable can show the install quest ticket, the action menu offers 「ホーム画面に追加」 and Settings shows the 「ホーム画面に追加」 row

### Requirement: Opening from the home screen for the first time is celebrated

The first time the app runs from the home screen on a device with a signed-in fan who completed onboarding, it SHALL show the celebration overlay with 「開演準備 OK！」 / "Ready for showtime!" before the screen it opens. While another celebration or an open quest ticket is on screen, or the navigation is hidden, the celebration SHALL wait until that is over. The celebration SHALL be shown once per device.

#### Scenario: Second launch
- **WHEN** the same fan opens the app from the home screen again
- **THEN** no celebration is shown

### Requirement: Installing is reported

The fan app SHALL send one usage analytics event with the fan's answer each time the fan starts installing from an offer (accepted or dismissed in the browser's install dialog, or the guide opened where the browser offers no dialog), naming the place it was started from (the install quest ticket, the prompt card, Settings, the action menu, a push offer, or the checkout's completion screen). The event SHALL obey the analytics opt-out.

#### Scenario: Install from the checkout completion screen
- **WHEN** a fan who is offered installing presses the add-to-home-screen button on the checkout's completion screen where the browser offers no install dialog
- **THEN** the 開演準備 guide opens, and one answer event with the checkout as its place is sent

## REMOVED Requirements

### Requirement: Installing is offered at three moments
**Reason**: The install step of the post-signup dialog is gone
**Migration**: Replaced by "Installing is offered outside the tab pages and Settings"
