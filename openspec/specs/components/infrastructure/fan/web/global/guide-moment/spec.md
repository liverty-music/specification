# components/infrastructure/fan/web/global/guide-moment Specification

## Purpose
A guide moment shows a fan one feature at the moment the fan needs it: the tutorial screen, which dims everything except the control the guide points to and shows one short line on a venue LED wall, with no steps and no button of its own. Each screen states its own moments (where, when and the line); this surface states what every moment shares.

## Requirements

### Requirement: Every guide is a tutorial screen that never blocks

Every guide in the fan app SHALL use one presentation, the tutorial screen: every guide moment, the Welcome demo's guide (route/welcome "The demo's guide points to a concert card"), the home-area prompt (global/home-area-selector) and help's replay. The app SHALL have no other guide surface. Except for the home-area prompt, which stays until an area is chosen, the tutorial screen SHALL NOT block.

#### Scenario: The page stays usable
- **WHEN** a guide moment is shown on Discovery's swap tile
- **THEN** the screen is dimmed except the tile, the page scrolls, and a tap on a bubble closes the guide and follows that artist

### Requirement: A tap or Escape acts on or closes a tutorial screen

Except for the home-area prompt, which stays until an area is chosen, the tutorial screen SHALL add no button and SHALL NOT lock scrolling, a tap on the target SHALL perform the target's own action, a tap on the dimmed area SHALL close the guide and still reach the page beneath, and pressing Escape SHALL close it. The Welcome demo's guide is not a guide moment: the requirements of this surface about being seen once and being reported do not apply to it.

#### Scenario: Tapping the target performs its action
- **WHEN** the fan taps the glowing swap tile
- **THEN** Discovery switches to the Concerts view, as a tap without the moment would

#### Scenario: Escape closes the guide
- **WHEN** a guide moment is shown and the fan presses Escape
- **THEN** the tutorial screen closes

### Requirement: The tutorial screen lights the target and shows the line on an LED wall

The tutorial screen SHALL dim the screen except the guide's target, which SHALL keep a brand-accent border and glow, and SHALL show the guide's line on a venue LED wall flown from a truss with lamps, between two line arrays. The LED wall SHALL NOT cover the target, except a target that fills the screen (Discovery's bubble field), where it stands along its top edge, and its words SHALL break at phrase boundaries, never inside a word. The tutorial screen SHALL appear only over a visible target.

#### Scenario: The words do not cover the target
- **WHEN** a guide moment is shown on a 320 px wide phone
- **THEN** the whole line is readable on the screen and no part of the LED wall lies over the target
- **AND** when the target fills the screen, as the bubble field of Discovery does, the wall ends where the target begins, over the page header, and covers none of it

#### Scenario: Japanese message breaks at phrase boundaries
- **WHEN** the line 「カードをタップして、チケットや会場をチェック」 takes two rows
- **THEN** no word such as 「チケット」 is split across the rows

### Requirement: The guide's line is announced as a status message

The guide's line SHALL be announced to assistive technology as a status message.

#### Scenario: Screen reader
- **WHEN** a guide moment appears
- **THEN** a screen reader announces its whole line once, from the start

### Requirement: The tutorial screen holds still under reduced motion

On the tutorial screen, with a reduced-motion preference the target's glow SHALL be steady and nothing SHALL move, bounce, shake or light up in sequence; the line SHALL still show.

#### Scenario: Reduced motion
- **WHEN** a fan with a reduced-motion preference gets a guide moment
- **THEN** the dim layer, the steady glow, the LED wall and the whole line appear at once, with no movement and no sound

### Requirement: The home-area prompt has the look, the words and the sound of a guide

The requirements of this surface about the look, the words and the sound SHALL apply to the home-area prompt as well.

#### Scenario: Home-area prompt under reduced motion
- **WHEN** the home-area prompt opens for a person with a reduced-motion preference
- **THEN** its line shows on the LED wall at once, with no movement and no sound

### Requirement: One guide moment at a time, never over another interruption

At most one guide SHALL be shown at a time, the Welcome demo's guide included. A guide moment SHALL NOT appear while a bottom sheet, a dialog, the home-area prompt, the celebration overlay or the post-signup dialog is open, except a moment whose target is inside the open concert sheet. When two moments are due at once, the one whose screen is shown SHALL appear and the other SHALL wait for its own conditions again.

#### Scenario: A dialog over the concert sheet
- **WHEN** a guest presses the 🔔 button and the sign-up dialog opens over the concert sheet
- **THEN** no guide moment is shown while the dialog is open

#### Scenario: Inside the concert sheet
- **WHEN** the concert sheet opens and its own moment is due
- **THEN** the moment appears inside the sheet

### Requirement: A guide moment held back by an open surface appears after it closes

A guide moment that was due while a bottom sheet, a dialog, the home-area prompt, the celebration overlay or the post-signup dialog was open SHALL appear once, after that surface closes, if the fan is still on the same screen.

#### Scenario: Home-area prompt open
- **WHEN** a moment becomes due on the Timetable while the home-area prompt is open
- **THEN** the moment does not appear until the prompt closes, and then appears once

### Requirement: A guide moment ends when the fan acts or moves on

A guide moment SHALL end when the fan uses its target, taps the dimmed area outside it, presses Escape, or leaves the screen, or when a bottom sheet, a dialog, the home-area prompt, the celebration overlay or the post-signup dialog opens over it, and SHALL leave nothing on screen. A tap on the LED wall SHALL NOT end it. A moment that such a surface ended before it counted as seen SHALL appear once more after the surface closes, if the fan is still on the same screen.

#### Scenario: Tap elsewhere
- **WHEN** the fan taps the dimmed area of a shown moment
- **THEN** the tutorial screen closes and the tap reaches the page

#### Scenario: Leaving the screen
- **WHEN** the fan leaves the screen while a moment is shown
- **THEN** no dim layer, glow or LED wall remains on the next screen

#### Scenario: A sheet opens over a shown moment
- **WHEN** a sheet opens over a moment that has been on screen for less than 3 seconds
- **THEN** the tutorial screen closes, and the moment appears again once the sheet closes

### Requirement: Each guide moment is shown once per device and survives sign-up

Each guide moment SHALL be shown at most once on a device. Seen moments SHALL stay seen through sign-up, sign-in and the reset of a guest's local data. A screen's own condition (for example the fan's follows or journeys) SHALL keep a moment from showing to a fan who already uses the feature, on any device.

#### Scenario: Sign-up keeps seen moments
- **WHEN** a guest who saw the bubble-field moment signs up and opens Discovery
- **THEN** the bubble-field moment does not appear again

### Requirement: A guide moment counts as seen once used or shown for 3 seconds

A guide moment SHALL count as seen once the fan used its target, or once it stayed on screen for 3 seconds; a moment that ended sooner by a tap elsewhere, by leaving the screen or by a surface opening over it SHALL NOT count as seen.

#### Scenario: Seen after 3 seconds
- **WHEN** a moment stays on screen for 3 seconds and the fan then leaves the screen
- **THEN** the moment does not appear again on this device

#### Scenario: Left at once
- **WHEN** a moment appears and the fan leaves the screen within 1 second
- **THEN** the moment can appear again on the fan's next visit to that screen

### Requirement: Help replays a guide moment

A help section that has a guide moment SHALL offer a 「チュートリアル」 (EN "Show me") button while that moment's target is on the screen, and no button while it is not (the bubble field on the Concerts view, the Tier view with no artist under NEARBY or HOME). Pressing it SHALL close help and show that moment on the current screen whether or not it was seen, under the rules of this surface except that the screen's own condition is not checked.

#### Scenario: Replay the hype moment
- **WHEN** a fan who has set hype levels before opens My Artists help on the Tier view and presses 「チュートリアル」 in the "Tier 表をシェア" section
- **THEN** help closes and the Tier view's moment appears on the first artist under NEARBY

### Requirement: Guide moments are reported

The fan app SHALL send one usage analytics event when a guide moment appears, one when the fan uses its target, and one when it ends otherwise, each naming the moment, whether the fan is a guest, and whether the fan is in onboarding; the ending event SHALL also say why it ended: a tap elsewhere, leaving the screen, or a sheet, dialog, home-area prompt or celebration opening over it. A moment kept from appearing by such a blocker sends no event until it appears.

#### Scenario: Moment used
- **WHEN** the swap-tile moment appears and the fan taps the tile
- **THEN** one event reports the moment shown and one reports it used, both naming the swap-tile moment

### Requirement: The words appear one at a time, with an equalizer and notes

The line on the LED wall SHALL appear one character at a time, one every 68 ms with 320 ms between two lines, each character popping in white, then yellow, then white with a pink glow. An equalizer under the words SHALL move while they appear and SHALL keep moving the same way afterwards. Each character that is not punctuation or a space SHALL play a soft electric-piano note on a pentatonic walk, and a short phrase SHALL end the line.

#### Scenario: The line appears character by character
- **WHEN** a tutorial screen with a line of two rows opens
- **THEN** the characters appear one after another, the second row starting after a longer pause, while the equalizer moves
- **AND** the equalizer keeps moving once the whole line is shown

#### Scenario: Notes follow the characters
- **WHEN** the line appears for a fan who has tapped on the page before, with Sound Effects on
- **THEN** each character other than punctuation and spaces plays a note at the app's volume, and a short phrase plays at the end of the line

### Requirement: A tap or a screen reader gets the whole line at once

A tap on the LED wall SHALL show the whole line at once. A screen reader SHALL get the whole line from the start.

#### Scenario: A tap shows the whole line
- **WHEN** the fan taps the LED wall while the line is still appearing
- **THEN** the whole line is shown at once and the tutorial screen stays open

### Requirement: The line's sound follows the sound setting and stops under reduced motion

The sound of the notes and the short phrase of the line on the LED wall SHALL follow the app's Sound Effects setting and volume, and SHALL be silent until the fan has interacted with the page. For the line on the LED wall, with a reduced-motion preference there SHALL be no animation and no sound.

#### Scenario: Sound Effects off
- **WHEN** a fan who turned Sound Effects off gets a tutorial screen
- **THEN** the line appears with no sound

#### Scenario: No interaction yet
- **WHEN** a tutorial screen opens before the fan has interacted with the page
- **THEN** the line appears with no sound

### Requirement: The tutorial screen turns on and fades out

The tutorial screen SHALL appear with its LED wall switching on, over about 420 ms, and SHALL fade out when it closes, over the `md.sys.spring.effects` duration (200 ms) with the effects spring's curve, instead of vanishing at once. While it fades out it SHALL take no tap. With a reduced-motion preference it SHALL appear and vanish without animation.

#### Scenario: The tutorial screen closes with a fade
- **WHEN** a tutorial screen is showing and its guide ends
- **THEN** it fades out over 200 ms and is then no longer rendered

### Requirement: The line on the LED wall does not stop for sound

While the line on the LED wall is being written ("The words appear one at a time, with an equalizer and notes"), the tutorial screen SHALL NOT stop to prepare sound.

#### Scenario: A line is written for a fan who has not tapped
- **WHEN** a guest opens Discovery directly and the bubble field's guide moment writes its line
- **THEN** no sound is prepared until the whole line is shown

#### Scenario: The fan taps the LED wall
- **WHEN** that guest taps the LED wall while the line is being written
- **THEN** the whole line is shown at once
- **AND** sound is prepared then, or, while the first bubble field still bleeds in, right after the entrance
