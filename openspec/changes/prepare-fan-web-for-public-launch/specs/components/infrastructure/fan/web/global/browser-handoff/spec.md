# Spec Delta

## Purpose

Browser handoff is the entrance screen that moves a visitor from the in-app browser of a social or messaging app (X, YouTube, Instagram, Facebook, LINE, TikTok) to the device's usual browser before they use the app. An in-app browser keeps its data apart from the usual browser, so follows made there are lost, passkey sign-in does not work and the app cannot be added to the home screen.

## ADDED Requirements

### Requirement: The app opens only in the usual browser

When the fan app runs on a phone or tablet in the in-app browser of an app the browser names, the app SHALL show the entrance screen in place of whatever screen the address leads to, to every visitor, signed in or not. The entrance screen SHALL offer no way to go on inside the in-app browser: it has no close or continue control, and the Escape key and the back gesture SHALL NOT reveal the app.

#### Scenario: Welcome inside an in-app browser

- **WHEN** a guest opens Welcome from an X ad inside X's in-app browser
- **THEN** the entrance screen is shown instead of Welcome

#### Scenario: Any other address inside an in-app browser

- **WHEN** a visitor opens a shared Concert page inside an in-app browser
- **THEN** the entrance screen is shown instead of the Concert page

#### Scenario: Signed-in fan inside an in-app browser

- **WHEN** a signed-in fan opens the Timetable inside an in-app browser
- **THEN** the entrance screen is shown instead of the Timetable

#### Scenario: iPad inside an in-app browser

- **WHEN** a guest opens the app in an app's in-app browser on an iPad, whose browser identifies itself as a Mac with a touch screen
- **THEN** the entrance screen is shown

### Requirement: Exempt screens and other browsers open as usual

The screens that complete something begun outside the app (the sign-in callbacks, email verification, the identity verification callback) and the legal documents are exempt: in an in-app browser they SHALL open as usual. The usual browser, the installed app, a desktop browser and an in-app browser that names no app SHALL never see the entrance screen.

#### Scenario: Email verification link inside an in-app browser

- **WHEN** a fan opens a verification email's link inside an in-app browser
- **THEN** the email verification screen is shown

#### Scenario: Leaving an exempt screen

- **WHEN** a visitor on an exempt screen inside an in-app browser moves to a screen that is not exempt
- **THEN** the app loads its top address and shows the entrance screen
- **AND** the exempt screen's address is not the one handed to the other browser

#### Scenario: Usual browser

- **WHEN** a guest opens Welcome in Chrome or Safari
- **THEN** Welcome is shown

#### Scenario: Installed app on iOS

- **WHEN** a guest opens the app added to an iPhone's home screen
- **THEN** Welcome is shown

#### Scenario: Web view that names no app

- **WHEN** a visitor opens the app in a web view whose user agent names no app
- **THEN** the app is shown as usual

### Requirement: The entrance screen welcomes the visitor

The entrance screen SHALL look like an admission ticket for a live show, in the app's stage-lit style: the service name, and below it the larger title "Welcome to Your Greatest Live Experience!!" in both languages. Apart from the ticket it SHALL carry only the way into the usual browser and the control that copies the address: no explanatory sentences.

#### Scenario: First sight

- **WHEN** the entrance screen is shown
- **THEN** it shows a ticket with "Liverty Music" and "Welcome to Your Greatest Live Experience!!", the way into the usual browser and a copy control

### Requirement: The visitor reaches the same address in the usual browser

The address the visitor arrived with, with its whole query string (campaign values, ad click values and a referral code included), SHALL be the one that opens in the usual browser and the one that is copied. URL をコピー (Copy link) SHALL copy the address and confirm it on the control itself. When copying fails, the screen SHALL show the address so that the visitor can select it.

#### Scenario: Copy the address

- **WHEN** a visitor who arrived at `/welcome?utm_source=x&twclid=abc` taps URL をコピー
- **THEN** that address is on the clipboard and the control says it was copied

#### Scenario: Copying fails

- **WHEN** the in-app browser refuses the copy
- **THEN** the screen shows the address

### Requirement: The app opens the usual browser where the in-app browser allows it

In an in-app browser verified on a real device to pass a request to open the device's default browser on to the system (YouTube on Android), the app SHALL ask the default browser to open the address as soon as the entrance screen is shown, and the ticket SHALL hold one button, ブラウザで開く (Open in browser), that asks again.

#### Scenario: YouTube on Android opens the browser by itself

- **WHEN** a visitor on Android opens `/welcome?utm_source=youtube&gclid=abc` in YouTube's in-app browser
- **THEN** the app asks the default browser to open `/welcome?utm_source=youtube&gclid=abc`, and the entrance screen holds ブラウザで開く

### Requirement: The ticket shows the steps where a page cannot open the browser

In every other in-app browser the ticket SHALL show the two steps by hand (the in-app browser's menu button, then ブラウザで開く), and an animated pointer SHALL point to that menu button where the in-app browser has it: at the bottom of the screen in X on Android, at the top right elsewhere. Where the menu is at the bottom, the in-app browser covers the foot of the page, so the copy control SHALL sit above the ticket.

#### Scenario: Other in-app browsers show the steps

- **WHEN** a visitor opens the app in Instagram's in-app browser
- **THEN** the ticket shows the menu button and ブラウザで開く as two steps, with the pointer to the top right, and the app asks for nothing by itself

#### Scenario: X on Android points to the menu at the bottom

- **WHEN** a visitor on Android opens the app in X's in-app browser
- **THEN** the ticket shows the two steps, with the pointer below it toward the bottom of the screen and URL をコピー above it

### Requirement: The handoff is recorded

The app SHALL send one usage analytics event when the entrance screen is shown, naming the in-app browser's app, and one each time the visitor asks to open the usual browser or copies the address, naming which.

#### Scenario: Visitor asks for the usual browser

- **WHEN** the entrance screen is shown in YouTube's in-app browser and the visitor taps ブラウザで開く
- **THEN** a shown event with app YouTube and a choice event with open-in-browser are sent
