# Celebration Overlay

## Purpose

Provides an emotional payoff on the Timetable, gated on the timetable being real (region set, data loaded). Fired from a single `maybeCelebrate()` decision point in two tiers: a light (no-confetti) acknowledgement on a guest's first timetable arrival during onboarding, and a full confetti celebration on the post-signup redirect that hands off to the PostSignupDialog. A sign-up started from a concert sheet's ticket sale notification button shows no celebration; the post-signup dialog says what follows instead.

## Requirements

### Requirement: Two-Tier Celebration Overlay

The system SHALL present a celebration overlay at two distinct moments on the Timetable, gated on the timetable being real (home area set and data loaded). How often each tier is shown is stated in "Each celebration tier is shown at most once".

#### Scenario: Celebration gated on timetable readiness

- **WHEN** the Timetable is reached during onboarding or just after sign-up
- **AND** the home area has not yet been chosen (the home-area prompt is open)
- **THEN** the system SHALL NOT show the celebration overlay
- **AND** the system SHALL decide whether to celebrate once the home area is chosen and the timetable data has loaded

#### Scenario: Reduced motion preference

- **WHEN** the user has a reduced-motion preference
- **THEN** either tier SHALL still appear under the same conditions, with the motion limits of "Celebration Reveals the Timetable Behind the Text"

### Requirement: Each celebration tier is shown at most once

Each tier SHALL be shown at most once on the device. The light tier counts as shown once the overlay has opened. The post-signup tier counts as shown once the post-signup sequence it leads to has ended: the post-signup dialog has opened, or it has no step to show and does not open ("The post-signup sequence survives closing the app" in the post-signup dialog). A fan who closes the app before that sees the celebration again on the next Timetable visit.

#### Scenario: Celebration does not replay

- **WHEN** a user who has already seen a given celebration tier, as the requirement counts it, returns to the Timetable
- **THEN** the system SHALL NOT display that celebration tier again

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

### Requirement: The post-signup celebration tier

- **Post-signup tier** (the Timetable right after a sign-up): renders with confetti, headline 「ようこそ！もうライブは見逃さない」 and a body of two lines, 「新着ライブは」 and 「Liverty Music にお任せ！」, and on dismissal opens the post-signup dialog. A sign-up started from a concert sheet's ticket sale notification button SHALL NOT show this tier; the post-signup dialog states what follows it instead.

The English locale SHALL show equivalent texts.

#### Scenario: Post-signup full celebration then dialog

- **WHEN** a newly signed-up user is redirected to the Timetable with a pending post-signup celebration
- **AND** the home area is set and the timetable data has loaded
- **THEN** the system SHALL display the overlay with confetti, 「ようこそ！もうライブは見逃さない」 and the two lines 「新着ライブは」 「Liverty Music にお任せ！」
- **AND** on dismissal the system SHALL open the post-signup dialog (per `post-signup-dialog`)

#### Scenario: Sign-up from the notification button

- **WHEN** a guest presses the ticket sale notification button on a concert sheet, chooses Sign Up and completes sign-up
- **THEN** the concert's detail sheet opens on the Timetable and no celebration overlay is shown, then or later

### Requirement: Celebration Reveals the Timetable Behind the Text

The celebration overlay SHALL make its own text the only text the fan can read. Behind the overlay, the timetable or the Timetable empty state SHALL be dimmed and blurred so that none of its text can be read through the overlay, while the shapes and colors of the timetable stay faintly visible. The headline SHALL enter by scaling up past its full size and settling back to it. With a reduced-motion preference, "Reduced motion calms the celebration" applies.

#### Scenario: Empty-state text behind the post-signup celebration cannot be read

- **WHEN** the post-signup celebration is shown over the Timetable empty state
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

### Requirement: The post-signup celebration adds confetti, sound and vibration

On the post-signup tier the celebration overlay SHALL also:

- burst confetti from the centre of the screen outward, with pieces of varied size, shape, speed and rotation;
- play one short celebratory sound, following the app's sound mute setting (no sound when muted);
- vibrate briefly once on devices that support vibration.

#### Scenario: Post-signup confetti, sound and vibration

- **WHEN** the post-signup celebration appears on a device that supports vibration, with sound not muted
- **THEN** confetti SHALL burst outward from the centre with pieces of varied size, shape, speed and rotation
- **AND** the headline SHALL scale up past its full size and settle
- **AND** one short celebratory sound SHALL play
- **AND** the device SHALL vibrate briefly once

#### Scenario: Muted sound

- **WHEN** the post-signup celebration appears while the app's sound is muted
- **THEN** no sound SHALL play
- **AND** the confetti and headline animation SHALL still run

### Requirement: Celebration sound and vibration wait for a tap on the page

The sound and the vibration of the post-signup celebration SHALL be given only where the browser allows them, which is once the fan has interacted with the page. A fan who arrives straight from the sign-up redirect, without a tap on the page since, SHALL see the confetti and the headline without sound or vibration; a fan who chose the home area on arrival has tapped and SHALL get both.

#### Scenario: No sound or vibration before the fan has touched the page

- **WHEN** the post-signup celebration appears on a page the fan has not tapped since the sign-up redirect
- **THEN** confetti SHALL burst and the headline SHALL scale up and settle
- **AND** no sound SHALL play and the device SHALL NOT vibrate

### Requirement: Reduced motion calms the celebration

With a reduced-motion preference the overlay SHALL show no confetti, no scaling and no vibration, and SHALL fade in and out over at most 100 ms. Tier gating, once-per-tier behaviour and tap-to-dismiss are defined by "Two-Tier Celebration Overlay".

#### Scenario: Reduced motion preference

- **WHEN** the user has a reduced-motion preference
- **THEN** no confetti, no headline scaling and no vibration SHALL occur
- **AND** the overlay SHALL fade in and out over at most 100 ms, without movement

#### Scenario: Existing celebration behavior is preserved

- **WHEN** the celebration overlay is shown in either tier
- **THEN** tier gating, at-most-once-per-tier behaviour and tap-to-dismiss SHALL follow "Two-Tier Celebration Overlay"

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
