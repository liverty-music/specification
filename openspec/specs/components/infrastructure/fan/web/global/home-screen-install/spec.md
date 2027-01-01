# components/infrastructure/fan/web/global/home-screen-install Specification

## Purpose
Decides when the fan app offers to be added to the home screen, lists the few places that offer it, and installs the app the way each platform allows: the browser's own install dialog where it exists, otherwise the 開演準備 (stage setup) guide, which turns the manual steps into stage lights that come on one by one. Once the app is on the home screen, every offer disappears for good.

## Requirements

### Requirement: Install-prompt listener registers before routing

The install-prompt event listener for `beforeinstallprompt` SHALL be registered before any route navigation begins, so that the event is not missed during the OIDC auth-callback page load.

#### Scenario: Listener registered before auth-callback navigation

- **WHEN** the application boots and the app shell activates
- **THEN** install-prompt handling SHALL be initialized as part of app shell activation
- **AND** the `beforeinstallprompt` event listener SHALL be registered before any route transition begins
- **AND** any `beforeinstallprompt` event fired during the `/auth/callback` route SHALL be captured

#### Scenario: Install row shows native button when prompt captured during auth-callback

- **WHEN** Chrome fires `beforeinstallprompt` during the `/auth/callback` page load
- **AND** the user completes sign-up and the post-signup dialog opens on the timetable
- **THEN** the captured install prompt SHALL be available to show
- **AND** the post-signup dialog SHALL display the native install button in the install row

### Requirement: Who is offered installing

The app SHALL offer installing only to a signed-in fan who has completed onboarding and whose app is not installed, on a browser that can install it: one that offers its own install prompt (Chrome, Edge), one that supports installing but has not offered the prompt yet, or Safari on iOS and iPadOS. A guest SHALL NOT be offered installing; the prompt card asks a guest to sign up instead.

#### Scenario: Signed-in fan on Chrome for Android
- **WHEN** a signed-in fan who completed onboarding uses the app in a Chrome tab on Android
- **THEN** the fan is offered installing

#### Scenario: Guest
- **WHEN** a guest who completed onboarding uses the app in a browser tab
- **THEN** the guest is not offered installing anywhere

### Requirement: When the app counts as installed

The app SHALL count as installed when this device recorded the install, when the browser reports `navigator.standalone === true`, or when the app runs in the `standalone` display mode.

#### Scenario: Opened from the home screen
- **WHEN** the fan opens the app from its home-screen icon
- **THEN** no install offer is shown

### Requirement: The install offer changes without a reload

The offer of installing SHALL change without a reload when its conditions change: when onboarding completes, when the browser's install prompt arrives, and when the app is installed.

#### Scenario: During onboarding
- **WHEN** a signed-in fan is at an onboarding step before COMPLETED and the browser fires `beforeinstallprompt`
- **THEN** the event is kept, and no install offer is shown until onboarding completes

#### Scenario: Onboarding completes in the session
- **WHEN** a signed-in fan completes onboarding in the current session
- **THEN** the install offers appear in that session without a reload

### Requirement: Where installing is offered

Installing SHALL be offered only in the places that "Installing is offered on the tab pages and in Settings" and "Installing is offered at three moments" list, each to a fan who is offered installing. No surface SHALL be fixed to the bottom of the screen to offer installing, and no other screen SHALL offer it.

#### Scenario: Nothing at the bottom of the screen
- **WHEN** a fan who is offered installing scrolls any screen
- **THEN** no install offer stays fixed above the navigation bar

### Requirement: Installing is offered on the tab pages and in Settings

A fan who is offered installing SHALL find the offer in:

- the install card at the top of the Timetable and My Artists lists (prompt-card);
- the 「ホーム画面に追加」 / "Add to home screen" row in Settings (route/settings);
- the 「ホーム画面に追加」 / "Add to home screen" item of the action menu on the tab pages (action-menu).

#### Scenario: The places on Android
- **WHEN** a signed-in fan on Chrome for Android who is offered installing opens the Timetable, then its action menu, then Settings
- **THEN** the Timetable shows the install card, the action menu offers 「ホーム画面に追加」 and Settings shows the 「ホーム画面に追加」 row

### Requirement: Installing is offered at three moments

Installing SHALL also be offered in:

- on iOS and iPadOS, the place of a push offer, because push there reaches only an app opened from the home screen (notification-prompt);
- the install step of the post-signup dialog (post-signup-dialog);
- the checkout's completion screen (route/checkout, "Outcome of placing the order").

#### Scenario: Push offer on iPhone
- **WHEN** a signed-in fan in iOS Safari without the app on the home screen saves a hype change on My Artists
- **THEN** the hype snack's action is 「ホーム画面に追加」, which opens the 開演準備 guide

### Requirement: Installing by platform

Every place that offers installing SHALL install the same way. When the browser has offered its own install prompt, the offer SHALL open it. Otherwise the offer SHALL open the 開演準備 guide for the platform. When the browser's install prompt arrives while a guide is open or an offer is shown, the offer SHALL open the browser's prompt from then on, without a reload.

#### Scenario: Browser install prompt
- **WHEN** the fan presses an install offer and the browser has offered its install prompt
- **THEN** the browser's install dialog opens

#### Scenario: No browser prompt
- **WHEN** the fan presses an install offer on iOS Safari, or on a browser that has not offered its prompt
- **THEN** the 開演準備 guide for that platform opens

#### Scenario: Prompt arrives later
- **WHEN** an install offer is shown in guide mode and the browser then fires `beforeinstallprompt`
- **THEN** pressing the offer opens the browser's install dialog

### Requirement: The 開演準備 guide

The guide SHALL be a sheet that presents adding the app to the home screen as setting up a stage, so that the steps read as a short game rather than a manual. It SHALL show the title 「開演準備」 / "Stage setup", a lead 「あと 3 ステップで準備完了！」 / "3 steps to showtime!", and the three steps as three stage lights in a row, with a counter (「1/3」) of the step in progress. The fan SHALL be able to close the guide at any step without recording anything.

#### Scenario: Closing the guide early
- **WHEN** the fan closes the guide on step 2
- **THEN** nothing is recorded and the install offers stay

### Requirement: The steps of the 開演準備 guide

On iOS and iPadOS the steps of the 開演準備 guide SHALL be: ① 「共有ボタン □↑ をタップ」, ② 「『ホーム画面に追加』を選ぶ」, ③ 「『追加』をタップして準備完了！」; on other browsers: ① 「メニュー ⋮ をタップ」, ② 「『ホーム画面に追加』を選ぶ」, ③ 「『追加』をタップして準備完了！」. The step in progress SHALL be highlighted and its light SHALL glow; on iOS the first step SHALL show an arrow pointing towards where Safari places its share button (the bottom toolbar on iPhone, the top toolbar on iPad).

#### Scenario: Steps on a browser other than Safari on iOS
- **WHEN** a signed-in fan on Chrome for Android opens the 開演準備 guide
- **THEN** the steps are ① 「メニュー ⋮ をタップ」, ② 「『ホーム画面に追加』を選ぶ」 and ③ 「『追加』をタップして準備完了！」, and the step in progress is highlighted with its light glowing

### Requirement: Finishing the 開演準備 guide records the install

In the 開演準備 guide, pressing 「次へ」 / "Next" SHALL light the current light with a short flare, play the tap sound and a haptic tick where the fan has them on, and move to the next step. On the last step the action SHALL read 「追加したよ」 / "Done"; pressing it SHALL record the app as installed, light the last light and close the guide.

#### Scenario: Going through the guide on iPhone
- **WHEN** a signed-in fan in iOS Safari opens the guide and presses 「次へ」 twice, then 「追加したよ」
- **THEN** the lights come on one by one while the counter goes 1/3, 2/3, 3/3, and the guide closes with the app recorded as installed
- **AND** every install offer disappears

### Requirement: The 開演準備 guide under reduced motion

Under reduced motion the stage lights of the 開演準備 guide SHALL switch on through a fade of at most 100 ms, with no flare and no moving arrow.

#### Scenario: Reduced motion
- **WHEN** the fan goes through the guide with `prefers-reduced-motion: reduce` active
- **THEN** each light switches on through a fade of at most 100 ms, with no flare and no moving arrow

### Requirement: Opening from the home screen for the first time is celebrated

The first time the app runs from the home screen on a device with a signed-in fan who completed onboarding, it SHALL show the celebration overlay with 「開演準備 OK！」 / "Ready for showtime!" before the screen it opens. While another celebration or the post-signup dialog is open, or the navigation is hidden, the celebration SHALL wait until that is over. The celebration SHALL be shown once per device.

#### Scenario: Second launch
- **WHEN** the same fan opens the app from the home screen again
- **THEN** no celebration is shown

### Requirement: Closing the first-launch celebration shows the push offer

When the fan is eligible for a push offer (notification-prompt "Push offer eligibility"), closing the celebration shown the first time the app runs from the home screen SHALL show the push offer as the first step of a sheet with the title 「新着ライブ、すぐ届けるね」 / "We'll bring you new shows right away", the action 「通知をオンにする」 and the text action 「あとで」.

#### Scenario: iPhone opened from the new icon
- **WHEN** a signed-in fan who followed the guide opens the app from the new home-screen icon for the first time
- **THEN** the celebration says 「開演準備 OK！」 and, after it closes, the push offer appears

### Requirement: Installing is permanent

Once the browser reports the app installed (`appinstalled`), or the fan confirms the install in the guide, the app SHALL record it on the device, and every install offer SHALL go at once, through each place's own exit, and SHALL NOT come back in later sessions.

#### Scenario: Installed through the browser dialog
- **WHEN** the fan accepts the browser's install dialog from the Settings row
- **THEN** the install card, the action menu item and the Settings row disappear and do not come back in later sessions

### Requirement: Install texts are translated

Every text of the install offers, the guide and the celebration SHALL come from the app's translations, in Japanese and English, and SHALL NOT be written in a template.

#### Scenario: English
- **WHEN** a fan using the app in English opens the guide
- **THEN** its title reads "Stage setup" and its steps are in English

### Requirement: Installing is reported

The fan app SHALL send one usage analytics event with the fan's answer each time the fan starts installing from an offer (accepted or dismissed in the browser's install dialog, or the guide opened where the browser offers no dialog), naming the place it was started from (the prompt card, Settings, the action menu, a push offer, the post-signup dialog, or the checkout's completion screen). The event SHALL obey the analytics opt-out.

#### Scenario: Install from the checkout completion screen
- **WHEN** a fan who is offered installing presses the add-to-home-screen button on the checkout's completion screen where the browser offers no install dialog
- **THEN** the 開演準備 guide opens, and one answer event with the checkout as its place is sent

### Requirement: An installed app is reported

The fan app SHALL send one usage analytics event when the app is installed, whatever started the install. The event SHALL obey the analytics opt-out.

#### Scenario: Install from the action menu
- **WHEN** a fan presses 「ホーム画面に追加」 in the action menu and accepts the browser's install dialog
- **THEN** one answer event with the answer accepted and the action menu as its place, and one installed event, are sent
