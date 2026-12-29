# Spec Delta

## ADDED Requirements

### Requirement: The start-up indicator is in the declared language
Before the organizer console has chosen a language, the text of its start-up indicator SHALL be Japanese, the language the page declares then.

#### Scenario: Console still starting
- **WHEN** a member opens the console and it has not started yet
- **THEN** the indicator reads 「読み込み中…」
