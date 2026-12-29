## ADDED Requirements

### Requirement: The first bubble field's entrance does not stop for sound

While the first bubble field bleeds in ("The first bubble field bleeds in"), Discovery SHALL NOT stop to prepare sound, whether or not the fan taps. A fan who tapped before arriving SHALL hear the sounds asked for during the entrance. A tap during the entrance with no sound prepared yet SHALL act as any tap, without its sound.

#### Scenario: A fan who only watches
- **WHEN** a guest opens Discovery directly and does not tap while the first bubble field bleeds in
- **THEN** no sound is prepared until the entrance is over

#### Scenario: A fan who comes from Welcome
- **WHEN** a guest taps 「アーティストをフォローする」 on Welcome and the first bubble field bleeds in on Discovery
- **THEN** no sound is prepared during the entrance
- **AND** the tutorial line's notes are heard from its first character

#### Scenario: A tap during the entrance
- **WHEN** a guest who opened Discovery directly makes their first tap on an artist bubble while the field still bleeds in
- **THEN** the artist is followed and the bubble bursts, with no sound and without the entrance stopping
- **AND** a tap after the entrance has its sound

#### Scenario: Sound Effects off
- **WHEN** a fan with Sound Effects off opens Discovery with no cached field and taps a bubble during the entrance
- **THEN** no sound is prepared and the entrance does not stop
