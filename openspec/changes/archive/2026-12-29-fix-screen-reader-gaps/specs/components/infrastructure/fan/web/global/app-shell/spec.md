# Spec Delta

## ADDED Requirements

### Requirement: Every list is read as a list
Every list on every screen, sheet and dialog of the fan app SHALL be exposed to a screen reader as a list with its items in each supported browser, whether or not the list shows bullets or numbers.

#### Scenario: A list that shows no bullets
- **WHEN** a screen reader reaches a list of the fan app that shows no bullets or numbers, outside the navigation
- **THEN** it is announced as a list, in Safari too

#### Scenario: Filter sheet choices
- **WHEN** a fan opens the Timetable's filter sheet with a screen reader
- **THEN** the artist choices and the ticket status choices are each announced as a list
