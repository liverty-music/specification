# Spec Delta

## ADDED Requirements

### Requirement: Every list of reception and its guide is read as a list
Every list on the reception screen and on the reception guide SHALL be exposed to a screen reader as a list with its items in each supported browser, whether or not the list shows bullets or numbers.

#### Scenario: Reasons of a refused admission
- **WHEN** the reception screen shows the reasons of a refused admission to venue staff who use a screen reader
- **THEN** the reasons are announced as a list, in Safari too

#### Scenario: Steps in the reception guide
- **WHEN** a screen reader reaches a list of the reception guide
- **THEN** it is announced as a list
