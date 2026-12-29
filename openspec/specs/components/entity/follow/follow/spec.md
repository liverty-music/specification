# Follow.Follow

## Purpose

Stores a new Follow of an artist by a fan, starting at hype level Nearby, and leaves an existing Follow for the same fan and artist untouched.

## Requirements

### Requirement: Follow creates at most one Follow per fan and artist

Follow SHALL store a Follow for the fan and the artist at hype level Nearby, set by default, with the current time as its create time. When the fan already follows the artist, Follow SHALL fail with AlreadyExists and leave the existing Follow, its hype level and who set it unchanged; this check comes before the limits below, so a repeat follow is never refused for them.

#### Scenario: First follow

- **WHEN** the fan does not follow the artist
- **THEN** a Follow at hype level Nearby, set by default, is stored with the current time as its create time

#### Scenario: Repeat follow

- **WHEN** the fan already follows the artist at hype level Away set by the fan
- **THEN** Follow fails with AlreadyExists and the Follow stays at Away set by the fan

#### Scenario: Repeat follow at the limit

- **WHEN** the fan at LiveHouse follows 30 artists and Follow is called for one of them
- **THEN** Follow fails with AlreadyExists, not FailedPrecondition

### Requirement: Follow fails with NotFound for a missing fan or artist

When the fan does not exist, or the artist does not exist and the limits below allow another follow, Follow SHALL fail with NotFound and store nothing; a FailedPrecondition from Follow always means the follow limit.

#### Scenario: Unknown artist

- **WHEN** the artist does not exist
- **THEN** Follow fails with NotFound and nothing is stored

### Requirement: A new Follow is announced with the change

When Follow stores a new Follow, it SHALL announce the Follow as created (Follow.Created), at hype level Nearby, together with the change: both are stored or neither is. When Follow fails, including with AlreadyExists, it SHALL announce nothing. When the announcement cannot be recorded, Follow SHALL fail with Unavailable and store no Follow.

#### Scenario: First follow announced

- **WHEN** the fan does not follow the artist and Follow is called
- **THEN** one follow is announced, carrying the Follow at Nearby

#### Scenario: Repeat follow

- **WHEN** the fan already follows the artist and Follow is called
- **THEN** Follow fails with AlreadyExists and nothing is announced

#### Scenario: Announcement cannot be recorded

- **WHEN** the fan does not follow the artist and the announcement cannot be recorded
- **THEN** Follow fails with Unavailable and the fan still does not follow the artist

### Requirement: Follow refuses a follow beyond the limit

Follow SHALL fail with FailedPrecondition, storing and announcing nothing, when the fan already follows as many artists as the follow limit of the fan's tier or more (the FollowPlan entity's tier table; a fan with no FollowPlan is on LiveHouse). The tier SHALL be read at the moment the Follow would be stored.

#### Scenario: At the limit

- **WHEN** the fan at LiveHouse follows 30 artists and Follow is called for a 31st
- **THEN** Follow fails with FailedPrecondition and the fan still follows 30 artists

#### Scenario: Paying fan at Hall

- **WHEN** the fan's FollowPlan is at Hall, the fan follows 30 artists and Follow is called for a 31st
- **THEN** the Follow is stored

### Requirement: One fan's follows and plan changes take effect one at a time

Follows by the same fan, and changes of the fan's FollowPlan or removals of the fan's Follows made with it, SHALL take effect one after the other, so neither two follows at once nor a follow during a change of tier leaves the fan above the follow limit in force after both.

#### Scenario: Follow while the plan drops

- **WHEN** the fan at Hall follows 45 artists, the plan is returning to LiveHouse with 15 of them removed, and Follow is called for another artist at that moment
- **THEN** the fan ends with at most 30 Follows

#### Scenario: Two follows at once at 29

- **WHEN** the fan at LiveHouse follows 29 artists and two different artists are followed at the same moment
- **THEN** one Follow is stored and the other fails with FailedPrecondition

### Requirement: A fan newly follows at most 50 artists a day

Follow SHALL fail with ResourceExhausted, storing and announcing nothing, when the fan has already newly followed 50 artists since 00:00 JST of the current day. Every stored Follow counts, including Follows the fan has removed since and repeated follows of the same artist after removing it. A refused follow does not count.

#### Scenario: 51st new follow of the day

- **WHEN** the fan has newly followed 50 artists today, unfollowed 40 of them, and Follow is called for another artist
- **THEN** Follow fails with ResourceExhausted

#### Scenario: Next day

- **WHEN** the fan newly followed 50 artists yesterday and Follow is called at 00:05 JST today
- **THEN** the Follow is stored
