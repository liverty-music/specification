# Spec Delta

## MODIFIED Requirements

### Requirement: Each date lists its concerts by stage

On the Timetable, the Welcome demo and the Concerts view (no AWAY lane), each date of the Timetable Grid SHALL list its concerts under its date separator, each card in the lane of its stage (Three-Lane Timetable Grid Layout). A lane with no concert on a date SHALL show a dash (「—」), or on the Timetable a quest ticket in its place (quest-ticket). A screen reader SHALL read the dates as a list and each date's lanes as a list. Tapping a card opens its concert, as each screen's route spec states.

#### Scenario: A date's concerts are in their stages' lanes

- **WHEN** a date has concerts at home, in a nearby prefecture and farther away
- **THEN** the date's separator SHALL be followed by those concerts' cards, each in the lane under its stage header: HOME, NEAR or AWAY

#### Scenario: A lane without a concert shows a dash

- **WHEN** a date has no concert for one of the stages
- **THEN** that date's lane for the stage SHALL show a dash (「—」)

#### Scenario: A screen reader reads dates and lanes as lists

- **WHEN** a screen reader reads the Timetable Grid
- **THEN** each date SHALL be an item of a list, with its separator read as a date
- **AND** the date's lanes SHALL be a list with one item for each lane shown
