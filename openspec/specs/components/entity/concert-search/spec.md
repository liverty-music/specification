# Concert Search

## Purpose

A ConcertSearch records, per Artist, the latest external concert search: when it started, how it ended, and when a batch of found concerts was last stored or staged for review. It decides whether another external search for that Artist is worth running.

| attribute | meaning | constraint |
|-----------|---------|------------|
| artist | the Artist searched | required; one ConcertSearch per Artist |
| search time | when the latest search started | required |
| status | pending, completed or failed | required |
| last find time | when a batch of found concerts last completed: each of them was then stored or staged for review | optional; absent means never |

```mermaid
erDiagram
  Artist ||--o| ConcertSearch : "is searched per"
```

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> completed
  pending --> failed
  completed --> pending
  failed --> pending
```

## Requirements

### Requirement: Fresh search

A ConcertSearch SHALL be fresh at a moment when its status is completed and less than the freshness window has passed since its search time.

#### Scenario: Completed within the window
- **WHEN** the status is completed, the search time is 13:30 and the moment is 14:00 with a 1-hour window
- **THEN** the ConcertSearch is fresh

#### Scenario: Completed outside the window
- **WHEN** the status is completed, the search time is 13:30 and the moment is 16:00 with a 1-hour window
- **THEN** the ConcertSearch is not fresh

#### Scenario: Failed search is never fresh
- **WHEN** the status is failed and the search time is 1 minute ago
- **THEN** the ConcertSearch is not fresh

### Requirement: Search still in progress

A ConcertSearch SHALL be in progress at a moment when its status is pending and less than the pending timeout has passed since its search time; a pending ConcertSearch older than that is treated as abandoned.

#### Scenario: Recent pending search
- **WHEN** the status is pending, the search time is 13:57 and the moment is 14:00 with a 5-minute timeout
- **THEN** the search is in progress

#### Scenario: Abandoned pending search
- **WHEN** the status is pending, the search time is 13:57 and the moment is 14:10 with a 5-minute timeout
- **THEN** the search is not in progress

#### Scenario: Completed search is not in progress
- **WHEN** the status is completed
- **THEN** the search is not in progress

### Requirement: Recently discovered

A ConcertSearch SHALL count as recently discovered at a moment when it has a last find time and less than the discovery window has passed since it. A ConcertSearch with no last find time is never recently discovered.

#### Scenario: Found 3 days ago with a 14-day window
- **WHEN** the last find time is 3 days before the moment and the window is 14 days
- **THEN** the ConcertSearch is recently discovered

#### Scenario: Never found
- **WHEN** the ConcertSearch has no last find time
- **THEN** it is not recently discovered

### Requirement: Time since when a search is due

A ConcertSearch SHALL be due since the latest of its search time, the moment it stops being fresh when it is completed, the moment the pending timeout has passed when it is pending, and the moment the discovery window after its last find time has passed. A search for the Artist is due at a moment when that time is not after it.

#### Scenario: Active Artist

- **WHEN** the search completed on 10 January at 18:00, the freshness window is 96 hours and nothing was found in the last 14 days
- **THEN** it is due since 14 January at 18:00

#### Scenario: Concert found recently

- **WHEN** the same search found a new concert, the last find time is 10 January at 18:00 and the discovery window is 14 days
- **THEN** it is due since 24 January at 18:00

#### Scenario: Failed search

- **WHEN** the search of 10 January at 18:00 failed and nothing was found in the last 14 days
- **THEN** it is due since 10 January at 18:00

#### Scenario: Pending search

- **WHEN** the search of 10 January at 18:00 is still pending, the pending timeout is 20 hours and nothing was found in the last 14 days
- **THEN** it is due since 11 January at 14:00
