## MODIFIED Requirements

### Requirement: Follow creates at most one Follow per fan and artist

Follow SHALL store a Follow for the fan and the artist at hype level Nearby, set by default, with the current time as its follow time. When the fan already follows the artist, Follow SHALL fail with AlreadyExists and leave the existing Follow, its hype level and who set it unchanged; this check comes before the limits below, so a repeat follow is never refused for them. When the fan or the artist does not exist, Follow SHALL fail with FailedPrecondition and store nothing.

#### Scenario: First follow

- **WHEN** the fan does not follow the artist
- **THEN** a Follow at hype level Nearby, set by default, is stored with the current time as its follow time

#### Scenario: Repeat follow

- **WHEN** the fan already follows the artist at hype level Away set by the fan
- **THEN** Follow fails with AlreadyExists and the Follow stays at Away set by the fan

#### Scenario: Repeat follow at the limit

- **WHEN** the fan follows 30 artists, the given limit is 30, and Follow is called for one of them
- **THEN** Follow fails with AlreadyExists, not FailedPrecondition

#### Scenario: Unknown artist

- **WHEN** the artist does not exist
- **THEN** Follow fails with FailedPrecondition and nothing is stored

## ADDED Requirements

### Requirement: Follow refuses a follow beyond the limit

Follow SHALL take a follow limit and SHALL fail with FailedPrecondition, storing and announcing nothing, when the fan already follows as many artists as the limit or more. Two follows of different artists by the same fan made at the same moment SHALL be counted one after the other, so the fan never ends above the limit through them.

#### Scenario: At the limit

- **WHEN** the fan follows 30 artists and Follow is called for a 31st with limit 30
- **THEN** Follow fails with FailedPrecondition and the fan still follows 30 artists

#### Scenario: Two follows at once at 29

- **WHEN** the fan follows 29 artists and two different artists are followed at the same moment with limit 30
- **THEN** one Follow is stored and the other fails with FailedPrecondition

### Requirement: A fan newly follows at most 50 artists a day

Follow SHALL fail with ResourceExhausted, storing and announcing nothing, when the fan has already newly followed 50 artists since 00:00 JST of the current day. Every stored Follow counts, including Follows the fan has removed since and repeated follows of the same artist after removing it. A refused follow does not count.

#### Scenario: 51st new follow of the day

- **WHEN** the fan has newly followed 50 artists today, unfollowed 40 of them, and Follow is called for another artist
- **THEN** Follow fails with ResourceExhausted

#### Scenario: Next day

- **WHEN** the fan newly followed 50 artists yesterday and Follow is called at 00:05 JST today
- **THEN** the Follow is stored
