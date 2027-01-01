# Spec Delta

## ADDED Requirements

### Requirement: Every list of the console and its guide is read as a list
Every list on every screen of the organizer console and on every page of its guide SHALL be exposed to a screen reader as a list with its items in each supported browser, whether or not the list shows bullets or numbers.

#### Scenario: A console list that shows no bullets
- **WHEN** a member reaches a list of the console that shows no bullets or numbers, outside the navigation, with a screen reader
- **THEN** it is announced as a list, in Safari too

#### Scenario: Steps in the guide
- **WHEN** a screen reader reaches the numbered steps of a chapter of the guide
- **THEN** they are announced as a list
