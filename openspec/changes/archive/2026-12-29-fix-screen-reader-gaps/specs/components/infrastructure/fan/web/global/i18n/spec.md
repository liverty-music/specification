# Spec Delta

## ADDED Requirements

### Requirement: Every text and accessible name is in the language shown
Every label, message, status and accessible name on the screens, sheets and dialogs of the fan app SHALL come in Japanese and in English and SHALL be in the language shown. Brand expressions, proper names and data are given as written. The sign-in start-up indicator and the start-up error page, which show before the app has chosen a language, are in the language the page declares then.

#### Scenario: English filter sheet
- **WHEN** a fan using the app in English opens the Timetable's filter sheet
- **THEN** its title, section headings, field labels and buttons are in English

#### Scenario: English order screen
- **WHEN** a fan using the app in English opens an order that is paid and has an issued ticket
- **THEN** the order's and the ticket's status labels are in English

#### Scenario: Japanese artist bubble field
- **WHEN** a screen reader reaches the artist bubble field on Discovery in Japanese
- **THEN** its name and keyboard instructions are in Japanese

#### Scenario: My Artists edit bar
- **WHEN** a screen reader reaches the edit bar of My Artists in English
- **THEN** its name is in English

#### Scenario: Loading placeholder
- **WHEN** a screen reader reaches the loading placeholder of My Artists in Japanese
- **THEN** what it reads is in Japanese

#### Scenario: Language choice on Welcome
- **WHEN** a screen reader reaches the language choice on Welcome in Japanese
- **THEN** the name of the group is in Japanese

#### Scenario: Timetable lanes
- **WHEN** a screen reader reaches the lanes of a date on the Timetable in Japanese
- **THEN** it reads no English name for that list

### Requirement: The start-up indicator is in the declared language
Before the fan app has chosen a language, the name of its sign-in start-up indicator SHALL be Japanese, the language the page declares then.

#### Scenario: Returning from sign-in
- **WHEN** the page a fan returns to after signing in shows its indicator before the app has started
- **THEN** the indicator's name is 「読み込み中」
