# Spec Delta

## ADDED Requirements

### Requirement: Every list is read as a list
Every list on every screen of the admin console SHALL be exposed to a screen reader as a list with its items in each supported browser, whether or not the list shows bullets or numbers.

#### Scenario: A list that shows no bullets
- **WHEN** an admin reaches a list of the admin console that shows no bullets or numbers, such as the Organizers list, with a screen reader
- **THEN** it is announced as a list, in Safari too
