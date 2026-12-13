## MODIFIED Requirements

### Requirement: One guide moment at a time, never over another interruption

At most one guide moment SHALL be shown at a time. A guide moment SHALL NOT appear while a bottom sheet, a dialog, the home-area prompt, the celebration overlay or the post-signup dialog is open, except a moment whose target is inside the open concert sheet. A moment that was due while such a surface was open SHALL appear once, after that surface closes, if the fan is still on the same screen. When two moments are due at once, the one whose screen is shown SHALL appear and the other SHALL wait for its own conditions again.

#### Scenario: Home-area sheet open
- **WHEN** the Tier view's moment becomes due while the home-area prompt is open on My Artists
- **THEN** the moment does not appear until the prompt closes, and then appears once

#### Scenario: A dialog over the concert sheet
- **WHEN** a guest presses the 🔔 button and the sign-up dialog opens over the concert sheet
- **THEN** no guide moment is shown while the dialog is open

#### Scenario: Inside the concert sheet
- **WHEN** the concert sheet opens and its own moment is due
- **THEN** the moment appears inside the sheet

### Requirement: A guide moment ends when the fan acts or moves on

A guide moment SHALL end when the fan uses its target, taps anywhere outside it, or leaves the screen, or when a bottom sheet, a dialog, the home-area prompt, the celebration overlay or the post-signup dialog opens over it, and SHALL leave nothing on screen. A moment that such a surface ended before it counted as seen SHALL appear once more after the surface closes, if the fan is still on the same screen.

#### Scenario: Tap elsewhere
- **WHEN** the fan taps outside the target of a shown moment
- **THEN** the glow and the line disappear and the tap reaches the page

#### Scenario: Leaving the screen
- **WHEN** the fan leaves the screen while a moment is shown
- **THEN** no glow or line remains on the next screen

#### Scenario: A sheet opens over a shown moment
- **WHEN** a sheet opens over a moment that has been on screen for less than 3 seconds
- **THEN** the glow and the line disappear, and the moment appears again once the sheet closes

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
