## MODIFIED Requirements

### Requirement: Follow creates the fan's Follow of the artist

Follow SHALL read the fan's follow limit from the fan's FollowPlan (FollowPlan.GetByUserID; a fan with none is on LiveHouse, limit 30) and create the fan's Follow of the artist through Follow.Follow with that limit, and succeed once it is stored. When the Follow cannot be stored, Follow SHALL do nothing else and fail: with FailedPrecondition when the fan is at the limit, with ResourceExhausted when the fan has newly followed 50 artists today, with Unavailable when Follow.Follow fails with Unavailable (its announcement cannot be recorded, so the call can be retried), and with Internal otherwise, including when the artist does not exist. When the FollowPlan cannot be read, Follow SHALL fail with that error's code and store nothing.

#### Scenario: Fan follows a new artist

- **WHEN** a fan follows an artist they do not follow
- **THEN** the Follow is stored and Follow succeeds

#### Scenario: Fan at the limit of their plan

- **WHEN** a fan at Hall who follows 50 artists follows another artist
- **THEN** Follow fails with FailedPrecondition, nothing is stored and no background work is started

#### Scenario: Fan without a FollowPlan at 30

- **WHEN** a fan with no FollowPlan who follows 30 artists follows another artist
- **THEN** Follow fails with FailedPrecondition

#### Scenario: Daily cap reached

- **WHEN** a fan who has newly followed 50 artists today follows another artist
- **THEN** Follow fails with ResourceExhausted and nothing is stored

#### Scenario: Announcement cannot be recorded

- **WHEN** Follow.Follow fails with Unavailable
- **THEN** Follow fails with Unavailable and no background work is started

#### Scenario: Unknown artist

- **WHEN** the artist does not exist
- **THEN** Follow fails with Internal and no background work is started
