# Discover new concerts

## Purpose

An Artist's newly announced concerts reach the catalog without anyone entering them: a search finds them, and each is published, held for review, or skipped, depending on what the catalog already knows.

```mermaid
eventmodeling
tf 01 pcr Schedule_DailyConcertSearch
tf 02 cmd ConcertUseCase_SearchNewConcerts
tf 03 cmd ConcertCreationUseCase_CreateFromDiscovered
tf 04 evt Concert_Created
```

## Requirements

### Requirement: A found concert is published or held for review

When ConcertUseCase.SearchNewConcerts finds new concerts for an Artist, it SHALL start ConcertCreationUseCase.CreateFromDiscovered, so that each new concert at a resolvable venue with a free slot becomes a Concert in the catalog, and each concert at an unresolvable venue, or beside another Concert at the Venue or of the Artist on that date that the same search did not list too, becomes a ConcertCandidate. A listing an admin already settled is skipped.

#### Scenario: New tour announced

- **WHEN** a followed Artist announces a three-stop tour at known venues and the daily search runs
- **THEN** the three stops are Concerts of one TOUR Series in the catalog

#### Scenario: Unknown venue

- **WHEN** a found concert's venue cannot be resolved
- **THEN** it is a ConcertCandidate and not a Concert

### Requirement: A concert sharing another Artist's discovered Event joins it

When ConcertUseCase.SearchNewConcerts finds new concerts for an Artist, it SHALL start ConcertCreationUseCase.CreateFromDiscovered, so that a concert that shares another Artist's discovered Event at the same start time and listed venue name joins it as a performer. A listing an admin already settled is skipped.

#### Scenario: Shared discovered Event

- **WHEN** a search finds a concert that shares another Artist's discovered Event at the same start time and listed venue name
- **THEN** the Artist joins that Event as a performer

### Requirement: Rediscovery changes nothing

A concert found again by a later search SHALL NOT be announced or stored a second time, and a start time announced later SHALL be filled onto the Artist's existing Concert, unless the Concert is an Organizer's, which discovery never fills.

#### Scenario: Same tour found next week

- **WHEN** the search runs again after the freshness window and the tour is unchanged
- **THEN** no new Concert, ConcertCandidate or Series exists

#### Scenario: Start time published later

- **WHEN** a stop first found without a start time is found again starting at 18:00
- **THEN** the existing Concert starts at 18:00 and no second Concert exists
