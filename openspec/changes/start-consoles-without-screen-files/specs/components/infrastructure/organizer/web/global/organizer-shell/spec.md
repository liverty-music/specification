## ADDED Requirements

### Requirement: Every screen comes with the script the organizer console starts with

The organizer console SHALL show each of its screens without loading a further script: the script it starts with, the one its page names, holds the screen it is opened on and every screen opened afterwards.

#### Scenario: No other script can be loaded
- **WHEN** the script the organizer console starts with is loaded and the server has no other script of the organizer console
- **THEN** the screen the address names is shown
- **AND** no error screen appears and the organizer console does not reload by itself

#### Scenario: A release replaces the files while the console is open
- **WHEN** a release removes the previous release's files while the organizer console is open, and the member opens another screen
- **THEN** that screen is shown, without a reload
