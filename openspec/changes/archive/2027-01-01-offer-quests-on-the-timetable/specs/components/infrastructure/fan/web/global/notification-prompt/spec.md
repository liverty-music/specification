# Spec Delta

## MODIFIED Requirements

### Requirement: The permission answer is reported

After the fan answers the browser's push-permission request, the fan app SHALL send one usage analytics event with the answer (granted, denied, or dismissed without an answer) and where the request started: the hype snack on My Artists (the notification prompt), the concert sheet, the push quest ticket, the sheet after the first launch from the home screen, Settings, or checkout.

#### Scenario: Fan denies
- **WHEN** the fan presses 「オンにする」 on the push offer and then blocks notifications in the browser's request
- **THEN** one event is sent with the answer denied and the notification prompt as its start

#### Scenario: Fan allows from the concert sheet
- **WHEN** the fan presses the push offer next to the push line of the ticket section and allows notifications in the browser's request
- **THEN** one event is sent with the answer granted and the concert sheet as its start

### Requirement: Where the push offer appears

The push offer SHALL appear only in these places: the push quest ticket on the Timetable (stated by the quest ticket surface), the sheet after the first launch from the home screen (stated by home-screen-install), the hype snack on My Artists (stated by the My Artists screen), next to the push line of the ticket section and of the out-of-range notice in the concert sheet (stated by the concert sheet surface), and the checkout's completion screen (stated by the checkout screen).

#### Scenario: Offer after sign-up

- **WHEN** a fan completes sign-up and reaches the Timetable with push open
- **THEN** the push quest ticket offers push notifications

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

- **WHEN** an eligible fan uses Discovery, the Timetable outside the push quest ticket and the concert sheet, Tickets or a Concert page
- **THEN** no push offer appears

## REMOVED Requirements

### Requirement: Only the post-signup offer is limited
**Reason**: The post-signup sheet is gone
**Migration**: The push quest ticket follows the quest ticket rules; the hype snack and concert sheet offers stay unlimited as their surfaces state
