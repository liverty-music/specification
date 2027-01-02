## MODIFIED Requirements

### Requirement: Loaded concerts are reused for 24 hours

While the app stays open, concerts read once SHALL be shown again without waiting for 24 hours. They are read again after that, after a restart, when the home area changes or the fan signs out, when the installed app returns to the foreground, after a follow or unfollow, when a merge of guest follows ends, and after a signed-in fan changes a hype level. The hype levels behind the highlight are read on each load.

#### Scenario: Returning within 24 hours

- **WHEN** the fan returns to the Timetable within 24 hours, the app still open, with the same follows and home area
- **THEN** the concerts are shown without reading them again

#### Scenario: After 24 hours

- **WHEN** more than 24 hours have passed
- **THEN** the concerts held are shown at once and read again behind them

#### Scenario: Back to the foreground

- **WHEN** the installed app returns to the foreground on the Timetable
- **THEN** the concerts are read again and replace the ones shown

#### Scenario: A new home area or a sign-out

- **WHEN** the home area changes or the fan signs out
- **THEN** the concerts held are dropped and the next Timetable reads them again

#### Scenario: After a follow or a hype change

- **WHEN** the fan follows or unfollows, or a signed-in fan changes a hype level, and it is saved
- **THEN** the next Timetable reads the concerts again

#### Scenario: A merge of guest follows ends

- **WHEN** a guest with 5 follows signs up and the Timetable opens before the last of them is saved
- **THEN** the Timetable reads the concerts again when the merge ends and shows those of all 5 artists, without the fan doing anything

#### Scenario: A change that is not saved

- **WHEN** a follow, unfollow or hype change fails
- **THEN** the concerts held stay in use

#### Scenario: The levels are read on each load

- **WHEN** the Timetable loads again
- **THEN** the fan's current hype levels decide the highlight
