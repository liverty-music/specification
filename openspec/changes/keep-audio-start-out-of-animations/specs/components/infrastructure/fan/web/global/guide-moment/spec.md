## ADDED Requirements

### Requirement: The line on the LED wall does not stop for sound

While the line on the LED wall is being written ("The words appear one at a time, with an equalizer and notes"), the tutorial screen SHALL NOT stop to prepare sound.

#### Scenario: A line is written for a fan who has not tapped
- **WHEN** a guest opens Discovery directly and the bubble field's guide moment writes its line
- **THEN** no sound is prepared until the whole line is shown

#### Scenario: The fan taps the LED wall
- **WHEN** that guest taps the LED wall while the line is being written
- **THEN** the whole line is shown at once
- **AND** sound is prepared then, or, while the first bubble field still bleeds in, right after the entrance
