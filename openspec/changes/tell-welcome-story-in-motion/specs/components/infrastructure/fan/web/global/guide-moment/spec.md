# Spec Delta

## MODIFIED Requirements

### Requirement: Every guide is a tutorial screen that never blocks

Every guide in the fan app SHALL use one presentation, the tutorial screen: every guide moment, the home-area prompt (global/home-area-selector) and help's replay. The app SHALL have no other guide surface. Except for the home-area prompt, which stays until an area is chosen, the tutorial screen SHALL NOT block.

#### Scenario: The page stays usable
- **WHEN** a guide moment is shown on Discovery's swap tile
- **THEN** the screen is dimmed except the tile, the page scrolls, and a tap on a bubble closes the guide and follows that artist

### Requirement: A tap or Escape acts on or closes a tutorial screen

Except for the home-area prompt, which stays until an area is chosen, the tutorial screen SHALL add no button and SHALL NOT lock scrolling, a tap on the target SHALL perform the target's own action, a tap on the dimmed area SHALL close the guide and still reach the page beneath, and pressing Escape SHALL close it.

#### Scenario: Tapping the target performs its action
- **WHEN** the fan taps the glowing swap tile
- **THEN** Discovery switches to the Concerts view, as a tap without the moment would

#### Scenario: Escape closes the guide
- **WHEN** a guide moment is shown and the fan presses Escape
- **THEN** the tutorial screen closes

### Requirement: One guide moment at a time, never over another interruption

At most one guide SHALL be shown at a time. A guide moment SHALL NOT appear while a bottom sheet, a dialog, the home-area prompt, the celebration overlay or a quest ticket is open, except a moment whose target is inside the open concert sheet. When two moments are due at once, the one whose screen is shown SHALL appear and the other SHALL wait for its own conditions again.

#### Scenario: A dialog over the concert sheet
- **WHEN** a guest presses the 🔔 button and the sign-up dialog opens over the concert sheet
- **THEN** no guide moment is shown while the dialog is open

#### Scenario: Inside the concert sheet
- **WHEN** the concert sheet opens and its own moment is due
- **THEN** the moment appears inside the sheet
