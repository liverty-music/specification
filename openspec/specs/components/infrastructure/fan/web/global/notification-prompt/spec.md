# Notification Prompt

## Purpose

Offers push notifications to a signed-in fan where the fan has just asked for something only push delivers (a hype change on My Artists, the ticket section of the concert sheet), on the push quest ticket of the Timetable and after the first launch from the home screen, and opens the browser's permission prompt only when the fan presses the offer.

## Requirements

### Requirement: The permission answer is reported

After the fan answers the browser's push-permission request, the fan app SHALL send one usage analytics event with the answer (granted, denied, or dismissed without an answer) and where the request started: the hype snack on My Artists (the notification prompt), the concert sheet, the post-signup sheet, the sheet after the first launch from the home screen, Settings, or checkout.

#### Scenario: Fan denies
- **WHEN** the fan presses 「オンにする」 on the push offer and then blocks notifications in the browser's request
- **THEN** one event is sent with the answer denied and the notification prompt as its start

#### Scenario: Fan allows from the concert sheet
- **WHEN** the fan presses the push offer next to the push line of the ticket section and allows notifications in the browser's request
- **THEN** one event is sent with the answer granted and the concert sheet as its start

### Requirement: Push offer comes before the browser permission prompt

The notification prompt SHALL be the app's own offer to turn on push notifications for new concerts, shown before the browser's permission prompt. The app SHALL show the browser's notification permission prompt only at once after the fan presses the action of a push offer, or turns on the push toggle in Settings; it SHALL never show it on app launch, on a screen load, or on any other event.

#### Scenario: Pressing the offer action shows the browser prompt

- **WHEN** a fan presses the action of a push offer
- **THEN** the browser's notification permission prompt appears at once

#### Scenario: No browser prompt on launch

- **WHEN** a signed-in fan with an undecided notification permission opens the app
- **THEN** no browser permission prompt and no push offer appear on launch

### Requirement: Where the push offer appears

The push offer SHALL appear only in these places: the first step of the post-signup sheet (stated by the post-signup dialog surface), the sheet after the first launch from the home screen (stated by home-screen-install), the hype snack on My Artists (stated by the My Artists screen), next to the push line of the ticket section and of the out-of-range notice in the concert sheet (stated by the concert sheet surface), and the checkout's completion screen (stated by the checkout screen).

#### Scenario: Offer after sign-up

- **WHEN** a fan completes sign-up and closes the celebration
- **THEN** the post-signup sheet's first step offers push notifications

#### Scenario: Offer after a hype change

- **WHEN** an eligible signed-in fan saves a hype change on My Artists
- **THEN** the hype snack offers push notifications

#### Scenario: Offer in the ticket section

- **WHEN** an eligible signed-in fan opens the concert sheet of an event they track
- **THEN** the push line of the ticket section offers push notifications

#### Scenario: Offer after the first launch from the home screen

- **WHEN** an eligible fan opens the app from the home screen for the first time and closes the celebration
- **THEN** the sheet that follows offers push notifications

### Requirement: No other screen shows a push offer

No screen or surface other than the places where the push offer appears SHALL show a push offer; the push toggle in Settings stays available at all times.

#### Scenario: No offer on other screens

- **WHEN** an eligible fan uses Discovery, the Timetable outside the concert sheet, Tickets or a Concert page
- **THEN** no push offer appears

### Requirement: Push offer eligibility

The push offer SHALL be shown only to a signed-in fan whose browser can receive push notifications and whose browser notification permission is undecided, or allowed while this browser is not registered for push; for the latter, pressing the offer SHALL register this browser without opening the browser's permission prompt. On iOS and iPadOS, the browser can receive push notifications only when the app was added to the home screen and opened from there. A guest SHALL never see a push offer.

#### Scenario: Guest

- **WHEN** a guest saves a hype change on My Artists
- **THEN** no push offer appears

#### Scenario: Permission already granted

- **WHEN** a signed-in fan whose browser already allows notifications and is registered for push saves a hype change
- **THEN** no push offer appears

#### Scenario: Permission granted but this browser not registered

- **WHEN** a signed-in fan whose browser allows notifications but is not registered for push saves a hype change and presses the offer in the hype snack
- **THEN** this browser is registered for push without a browser prompt, and new concerts that match the fan's hype levels reach it

### Requirement: An ineligible fan with push off gets another action in the offer's place

Where a signed-in fan whose push is off is not eligible, the place of the push offer SHALL show another action instead: on iOS and iPadOS without the app on the home screen, the action 「ホーム画面に追加」 / "Add to home screen", which opens the 開演準備 guide (home-screen-install); where the browser blocked notifications or cannot receive them otherwise, the action 「設定」, which opens Settings, where the fan is told how to turn notifications on.

#### Scenario: Permission blocked

- **WHEN** a signed-in fan whose browser blocked notifications saves a hype change
- **THEN** no push offer appears and the hype snack's action is 「設定」

#### Scenario: iOS Safari without the app on the home screen

- **WHEN** a signed-in fan uses the app in iOS Safari without adding it to the home screen and saves a hype change
- **THEN** no push offer appears and the hype snack's action is 「ホーム画面に追加」, which opens the 開演準備 guide

### Requirement: Outcome of the browser permission prompt

After the fan answers the browser's permission prompt opened from a push offer, the app SHALL report the outcome. When the fan allows notifications, the app SHALL register push notifications for this browser and show a snack 「新しいライブを通知します。設定からいつでも止められます」 (EN "We'll notify you of new concerts. You can turn this off in Settings anytime.").

#### Scenario: Fan allows

- **WHEN** the fan allows notifications in the browser prompt
- **THEN** new concerts that match the fan's hype levels reach this browser by push
- **AND** a snack says 「新しいライブを通知します。設定からいつでも止められます」

### Requirement: Blocking the permission prompt shows a snack and closing it shows nothing

When the fan blocks notifications in the browser's permission prompt opened from a push offer, the app SHALL show a snack 「通知はブロックされています。ブラウザの設定から変更できます」 (EN "Notifications are blocked. You can change this in your browser settings."). When the fan closes the prompt without answering, the app SHALL show nothing.

#### Scenario: Fan blocks

- **WHEN** the fan blocks notifications in the browser prompt
- **THEN** a snack says 「通知はブロックされています。ブラウザの設定から変更できます」
- **AND** no push offer appears again

#### Scenario: Fan closes the prompt

- **WHEN** the fan closes the browser prompt without answering
- **THEN** no snack appears

### Requirement: Only the post-signup offer is limited

The post-signup sheet SHALL show its offer once per sign-up. The offers in the hype snack and in the concert sheet SHALL have no limit of their own: each appears whenever its surface shows it and the fan is eligible, because the fan has just asked for something only push delivers.

#### Scenario: Every hype change with push off

- **WHEN** an eligible fan saw the offer in the hype snack, let it go unanswered, and saves another hype change in the same session
- **THEN** the hype snack offers push notifications again

#### Scenario: After several unanswered offers

- **WHEN** an eligible fan has let the offer go unanswered 5 times and opens the concert sheet of an event they track
- **THEN** the push line of the ticket section still offers push notifications
