# Spec Delta

## MODIFIED Requirements

### Requirement: One guide moment at a time, never over another interruption

At most one guide SHALL be shown at a time, the Welcome demo's guide included. A guide moment SHALL NOT appear while a bottom sheet, a dialog, the home-area prompt, the celebration overlay or a quest ticket is open, except a moment whose target is inside the open concert sheet. When two moments are due at once, the one whose screen is shown SHALL appear and the other SHALL wait for its own conditions again.

#### Scenario: A dialog over the concert sheet
- **WHEN** a guest presses the 🔔 button and the sign-up dialog opens over the concert sheet
- **THEN** no guide moment is shown while the dialog is open

#### Scenario: Inside the concert sheet
- **WHEN** the concert sheet opens and its own moment is due
- **THEN** the moment appears inside the sheet

### Requirement: A guide moment held back by an open surface appears after it closes

A guide moment that was due while a bottom sheet, a dialog, the home-area prompt, the celebration overlay or a quest ticket was open SHALL appear once, after that surface closes, if the fan is still on the same screen.

#### Scenario: Home-area prompt open
- **WHEN** a moment becomes due on the Timetable while the home-area prompt is open
- **THEN** the moment does not appear until the prompt closes, and then appears once

### Requirement: A guide moment ends when the fan acts or moves on

A guide moment SHALL end when the fan uses its target, taps the dimmed area outside it, presses Escape, or leaves the screen, or when a bottom sheet, a dialog, the home-area prompt, the celebration overlay or a quest ticket opens over it, and SHALL leave nothing on screen. A tap on the LED wall SHALL NOT end it. A moment that such a surface ended before it counted as seen SHALL appear once more after the surface closes, if the fan is still on the same screen.

#### Scenario: Tap elsewhere
- **WHEN** the fan taps the dimmed area of a shown moment
- **THEN** the tutorial screen closes and the tap reaches the page

#### Scenario: Leaving the screen
- **WHEN** the fan leaves the screen while a moment is shown
- **THEN** no dim layer, glow or LED wall remains on the next screen

#### Scenario: A sheet opens over a shown moment
- **WHEN** a sheet opens over a moment that has been on screen for less than 3 seconds
- **THEN** the tutorial screen closes, and the moment appears again once the sheet closes
