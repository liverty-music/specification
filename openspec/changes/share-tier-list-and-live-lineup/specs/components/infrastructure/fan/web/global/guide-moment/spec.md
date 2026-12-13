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
