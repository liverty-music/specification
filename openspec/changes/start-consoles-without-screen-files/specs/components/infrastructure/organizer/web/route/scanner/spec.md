## ADDED Requirements

### Requirement: The screen comes with the script the venue scanner starts with

The venue scanner SHALL show its screen without loading a further script: the script it starts with, the one its page names, holds the screen. What only scanning needs, such as the QR decoder, is loaded when scanning needs it.

#### Scenario: No other script can be loaded
- **WHEN** the script the venue scanner starts with is loaded and the server has no other script of the venue scanner
- **THEN** the scanner screen is shown
- **AND** no error screen appears and the venue scanner does not reload by itself
