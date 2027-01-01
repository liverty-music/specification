# Celebration Overlay

## Purpose

Marks two first times with a short celebration over the screen: a light one without confetti on a guest's first arrival at the Timetable during onboarding, once the timetable is real (home area set, data loaded), and one with confetti, sound and vibration on the first launch from the home screen (home-screen-install). A sign-up has no celebration of its own; its quest ticket is stamped and torn instead (quest-ticket).

## Requirements

### Requirement: The light celebration tier

- **Light tier** (a fan in onboarding arriving at the Timetable): shown only when the fan follows at least 1 artist AND the timetable holds at least 1 concert. It renders without confetti and shows three lines: 「タイムテーブル完成！」, 「{{artists}}組のアーティストの{{concerts}}公演が見つかりました」 (the number of followed artists and the number of concerts on the timetable) and 「タップして見てみよう」.

The English locale SHALL show equivalent texts.

#### Scenario: Guest light celebration on first timetable

- **WHEN** a fan in onboarding who follows 5 artists reaches the Timetable for the first time
- **AND** the home area is set and the timetable holds 12 concerts
- **AND** the light celebration has not been shown on this device
- **THEN** the overlay SHALL show 「タイムテーブル完成！」, 「5組のアーティストの12公演が見つかりました」 and 「タップして見てみよう」 without confetti
- **AND** the overlay SHALL be dismissible by tap
- **AND** the light celebration SHALL not be shown again on this device

#### Scenario: Follows but no concert yet

- **WHEN** a fan in onboarding who follows at least 1 artist reaches the Timetable
- **AND** the timetable holds no concert
- **THEN** the system SHALL NOT display the light celebration
- **AND** the Timetable empty state (i18n "Empty screens speak in the friend voice") SHALL guide the fan instead

#### Scenario: No follows

- **WHEN** a fan in onboarding with no followed artist reaches the Timetable
- **THEN** the system SHALL NOT display the light celebration

#### Scenario: No light celebration for a completed guest revisiting the timetable

- **WHEN** a fan whose onboarding is already completed navigates to the Timetable
- **THEN** the system SHALL NOT display the light celebration overlay

### Requirement: Reduced motion calms the celebration

With a reduced-motion preference the overlay SHALL show no confetti, no scaling and no vibration, and SHALL fade in and out over at most 100 ms.

#### Scenario: Reduced motion preference

- **WHEN** the user has a reduced-motion preference
- **THEN** no confetti, no headline scaling and no vibration SHALL occur
- **AND** the overlay SHALL fade in and out over at most 100 ms, without movement

### Requirement: The celebration opens once no sheet is on screen

The system SHALL open a celebration overlay only when no bottom sheet and no home-area prompt is on screen, so that its animation is seen.

#### Scenario: Celebration plays after the home-area prompt closes

- **WHEN** a guest in onboarding who follows 3 artists chooses a home area in the home-area prompt on arrival at the Timetable, and the Timetable's data loads while the prompt is still closing
- **THEN** the celebration overlay is not active while the prompt is on screen
- **AND** the overlay opens, with its entrance animation, once the prompt has closed

### Requirement: A pending celebration is decided after the last sheet closes

When the Timetable becomes real while a bottom sheet or a home-area prompt is still open (the home-area prompt closes only after the fan's choice is saved, and the Timetable loads behind it), the system SHALL wait until the last of them has closed and then decide whether to celebrate and whether the onboarding completion latch applies, in that order. When the fan leaves the Timetable first, the system SHALL decide nothing.

#### Scenario: Fan leaves the Timetable while a sheet is open

- **WHEN** the Timetable becomes real while a bottom sheet is open, and the fan leaves the Timetable before the sheet closes
- **THEN** the system decides neither whether to celebrate nor whether the onboarding completion latch applies

### Requirement: The scrim fades in with the celebration

The celebration's dark, blurred scrim SHALL fade in over the `md.sys.motion.duration.medium4` duration (400 ms) with the `md.sys.motion.easing.standard` easing when the celebration opens, in step with its fade-out on exit, instead of appearing at full strength while its text animates in. Under reduced motion the scrim fades over at most 100 ms.

#### Scenario: The celebration opens

- **WHEN** the celebration opens
- **THEN** the scrim starts transparent and reaches its full strength over 400 ms while the text animates in

### Requirement: A celebration covers the screen behind its text

The celebration overlay SHALL make its own text the only text the fan can read. Behind the overlay, the screen SHALL be dimmed and blurred so that none of its text can be read through the overlay, while its shapes and colors stay faintly visible. The headline SHALL enter by scaling up past its full size and settling back to it. 

#### Scenario: Empty-state text behind a celebration cannot be read

- **WHEN** a celebration is shown over the Timetable empty state
- **THEN** the empty-state text SHALL NOT be readable through the overlay
- **AND** the headline and body of the celebration SHALL be fully legible

#### Scenario: Heading and sub-text stay legible over bright cards

- **WHEN** the light celebration is shown over bright timetable cards
- **THEN** the card colors SHALL remain faintly visible
- **AND** no card text SHALL be readable through the overlay
- **AND** the three celebration lines SHALL be fully legible

#### Scenario: Timetable colors remain visible at the screen edges

- **WHEN** the celebration overlay is displayed over the loaded timetable
- **THEN** the timetable's card colors SHALL remain faintly visible at the screen edges
- **AND** no timetable text SHALL be readable through the overlay

#### Scenario: A tap dismisses it

- **WHEN** a celebration is shown and the fan taps it
- **THEN** it closes and the screen behind it is readable

### Requirement: The Timetable celebration
The system SHALL present the celebration overlay on the Timetable once the timetable is real (home area set and data loaded), for "The light celebration tier" only.

#### Scenario: Celebration gated on timetable readiness
- **WHEN** the Timetable is reached during onboarding and the home-area prompt is open
- **THEN** the system SHALL NOT show the celebration overlay, and SHALL decide once the home area is chosen and the data has loaded

#### Scenario: After sign-up
- **WHEN** a newly signed-up fan reaches the Timetable
- **THEN** no celebration overlay is shown

### Requirement: The light celebration is shown at most once
The light celebration SHALL be shown at most once on the device, and counts as shown once the overlay has opened.

#### Scenario: Celebration does not replay
- **WHEN** a fan who has seen it returns to the Timetable
- **THEN** it SHALL NOT be displayed again

### Requirement: The first-launch celebration adds confetti, sound and vibration
On the first launch from the home screen (home-screen-install), the celebration overlay SHALL also burst confetti from the centre with pieces of varied size, shape, speed and rotation, play one short celebratory sound unless sound is muted, and vibrate briefly once where the device can, each only where the browser allows it.

#### Scenario: First launch with sound on
- **WHEN** the first-launch celebration appears after the fan has pressed on the page, with sound not muted
- **THEN** confetti bursts, one celebratory sound plays and the device vibrates once
