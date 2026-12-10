# Spec Delta

## Purpose

Browser handoff is the dialog that moves a guest from the in-app browser of a social or messaging app (X, YouTube, Instagram, Facebook, LINE, TikTok) to the device's usual browser before the guest follows anyone, because a guest's follows stay in the browser they were made in and an in-app browser keeps them apart from the usual one.

## ADDED Requirements

### Requirement: The guest is offered the usual browser before the first follow

When the fan app runs in the in-app browser of a social or messaging app, as the browser identifies itself, the app SHALL show the handoff dialog to a guest who follows no artist when the guest taps `[Get Started]` on Welcome, and when the guest is about to make their first follow on any screen. The dialog SHALL say, in the friend voice, that follows made here stay in this app's browser, and SHALL offer いつものブラウザで開く (Open in my browser) and このまま続ける (Continue here). The dialog SHALL be shown at most once per visit: after このまま続ける, or after the guest closes the dialog, the tap that opened it SHALL proceed and the dialog SHALL NOT be shown again until the page is loaded anew. A signed-in fan, a guest who already follows an artist, the usual browser and the installed app SHALL never see it.

#### Scenario: Get Started inside an in-app browser
- **WHEN** a guest who follows no artist opens Welcome from an X ad inside X's in-app browser and taps `[Get Started]`
- **THEN** the handoff dialog opens before Discovery

#### Scenario: First follow on a shared Concert page
- **WHEN** a guest who follows no artist opens a shared Concert page inside an in-app browser and taps follow
- **THEN** the handoff dialog opens and the artist is not followed yet

#### Scenario: Continue here
- **WHEN** the guest taps このまま続ける
- **THEN** the dialog closes, the tap that opened it proceeds (Discovery opens, or the artist is followed), and the dialog is not shown again in this visit

#### Scenario: Usual browser
- **WHEN** a guest taps `[Get Started]` in Chrome or Safari
- **THEN** no handoff dialog is shown

#### Scenario: Installed app on iOS
- **WHEN** a guest taps `[Get Started]` in the app added to an iPhone's home screen
- **THEN** no handoff dialog is shown

### Requirement: The same address opens in the usual browser

いつものブラウザで開く SHALL open the address the guest is on, with its whole query string (campaign values, ad click values and a referral code included), in the usual browser. On Android it SHALL open the address directly in the device's default browser, except in an in-app browser known not to pass such a request to the system, where the dialog SHALL behave as on iOS. On iOS, where a web page cannot open the usual browser, the dialog SHALL instead show how to open the page in Safari from the in-app browser's menu and offer to copy the address, with a snack bar confirming the copy.

#### Scenario: Android hands over the address
- **WHEN** a guest on Android opened `/welcome?utm_source=x&twclid=abc` in an in-app browser and taps いつものブラウザで開く
- **THEN** the default browser opens `/welcome?utm_source=x&twclid=abc`

#### Scenario: Android in-app browser that keeps the address
- **WHEN** a guest on Android taps いつものブラウザで開く in an in-app browser known not to pass the address to the system
- **THEN** the dialog shows the steps to open the page in the usual browser and a button that copies the address

#### Scenario: iOS shows the way to Safari
- **WHEN** a guest on an iPhone taps いつものブラウザで開く
- **THEN** the dialog shows the steps to open the page in Safari and a button that copies the address

### Requirement: Handoff choices are recorded

The app SHALL send one usage analytics event when the handoff dialog opens, naming the in-app browser's app and what opened the dialog, and one when the guest chooses, naming the choice.

#### Scenario: Guest chooses the usual browser
- **WHEN** the dialog opened from `[Get Started]` in YouTube's in-app browser and the guest taps いつものブラウザで開く
- **THEN** a dialog-shown event with app YouTube and trigger Get Started, and a choice event with open-in-browser, are sent
