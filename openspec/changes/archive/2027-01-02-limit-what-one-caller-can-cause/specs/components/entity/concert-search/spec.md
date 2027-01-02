## ADDED Requirements

### Requirement: Time since when a search is due

A ConcertSearch SHALL be due since the latest of its search time, the moment it stops being fresh when it is completed, the moment the pending timeout has passed when it is pending, and the moment the discovery window after its last find time has passed. A search for the Artist is due at a moment when that time is not after it.

#### Scenario: Active Artist

- **WHEN** the search completed on 10 January at 18:00, the freshness window is 96 hours and nothing was found in the last 14 days
- **THEN** it is due since 14 January at 18:00

#### Scenario: Concert found recently

- **WHEN** the same search found a new concert on 10 January at 18:00 and the discovery window is 14 days
- **THEN** it is due since 24 January at 18:00

#### Scenario: Failed search

- **WHEN** the search of 10 January at 18:00 failed and nothing was found in the last 14 days
- **THEN** it is due since 10 January at 18:00

#### Scenario: Pending search

- **WHEN** the search of 10 January at 18:00 is still pending, the pending timeout is 20 hours and nothing was found in the last 14 days
- **THEN** it is due since 11 January at 14:00
