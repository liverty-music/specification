# Spec Delta

## ADDED Requirements

### Requirement: Each date lists its concerts by stage

On the Timetable, the Welcome demo and the Concerts view (no AWAY lane), each date of the Timetable Grid SHALL list its concerts under its date separator, each card in the lane of its stage (Three-Lane Timetable Grid Layout). A lane with no concert on a date SHALL show a dash (「—」). A screen reader SHALL read the dates as a list and each date's lanes as a list. Tapping a card opens its concert, as each screen's route spec states.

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

### Requirement: A laser beam falls on each matched card

While the beam effect is on, each matched card on screen SHALL have a laser beam in its card's colours, falling from the top of the lanes to the card's top edge, and an unmatched card SHALL have none. On the Timetable the effect is on while the fan has turned it on (global/action-menu "User can toggle the laser beam spotlight effect on the timetable"). The Concerts view SHALL show no laser beam.

#### Scenario: Matched cards on screen are lit

- **WHEN** the beam effect is on and matched and unmatched cards are on screen
- **THEN** a laser beam SHALL reach from the top of the lanes to each matched card
- **AND** no laser beam SHALL reach an unmatched card

#### Scenario: A laser beam has its card's colours

- **WHEN** a beam reaches down to a matched card, for an artist of any hue from 0 to 359 degrees
- **THEN** the body of the beam SHALL have the two colours of the card's fill, each on the side of the card where the fill has it
- **AND** the two edges of the beam SHALL have the colour of the card's border

#### Scenario: The Concerts view shows no laser beam

- **WHEN** the Concerts view lists a matched concert
- **THEN** no laser beam SHALL be shown

## REMOVED Requirements

### Requirement: Timetable Grid Custom Element

**Reason**: It described a custom element and its bindings instead of what a fan sees and can do. No screen sets its read-only mode, and its stage header, lanes, date separator and card selection are stated by "Three-Lane Timetable Grid Layout" and the route specs.
**Migration**: "Each date lists its concerts by stage" and "A laser beam falls on each matched card" replace it. The read-only mode is removed with no replacement.

### Requirement: Event card computes display properties

**Reason**: It described a component's computed values: a background colour taken from the artist name, which "Artist color source" and design-tokens "Artist colours" define, a date the card does not show, and a selection event that the route specs state as opening the concert.
**Migration**: None. Those requirements state a card's colours and what a tap does.

### Requirement: Live highway displays grouped events

**Reason**: There is no `LiveHighway` component. "Timetable displays empty state" states the empty state, and the route specs state opening a concert.
**Migration**: None.
