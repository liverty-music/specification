## ADDED Requirements

### Requirement: Sensitive categories never leave the app

Before an event leaves the app, the app SHALL remove every property whose name says it holds a sensitive category of personal information or a birth date, and SHALL replace a precise age with a coarse range named after the property with `_bucket` added. A name SHALL count by its words (`user_race` and `userAge` do; `images`, `message_count` and `trace_source`, which only contain the letters, do not), and every other property SHALL be sent unchanged.

#### Scenario: A property of a sensitive category
- **WHEN** an event carries `medical_condition` among other properties
- **THEN** the event is sent without it, with the others unchanged

#### Scenario: A precise age
- **WHEN** an event carries `age` 29
- **THEN** the event is sent with `age_bucket` `25_34` and without `age`

#### Scenario: A precise age in a longer name
- **WHEN** an event carries `userAge` 29 and `user_ethnicity`
- **THEN** the event is sent with `userAge_bucket` `25_34`, without `userAge` and without `user_ethnicity`

#### Scenario: A name that only contains the letters of a filtered word
- **WHEN** an event carries `images`, `page_name`, `message_count`, `trace_source` and `reunion_tour`
- **THEN** the event is sent with all of them unchanged
