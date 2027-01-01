## MODIFIED Requirements

### Requirement: Only a never-searched Artist is searched

SearchNewConcertsOnFirstFollow SHALL read the Artist's ConcertSearch (ConcertSearch.GetByArtistID). When the Artist has never been searched (NotFound), it SHALL run SearchNewConcerts for the Artist, unless "No search on a follow once 70 Artists were searched in 24 hours" holds it back. When a ConcertSearch exists, whatever its status, it SHALL start no search and succeed. Follows of one never-searched Artist announced together may each run it; SearchNewConcerts stores no concert twice.

#### Scenario: Artist never searched

- **WHEN** SearchNewConcertsOnFirstFollow runs for an Artist with no ConcertSearch and 21 Artists were searched in the last 24 hours
- **THEN** SearchNewConcerts runs for the Artist

#### Scenario: Artist searched before

- **WHEN** SearchNewConcertsOnFirstFollow runs for an Artist that has a ConcertSearch
- **THEN** no search starts and SearchNewConcertsOnFirstFollow succeeds

## ADDED Requirements

### Requirement: No search on a follow once 70 Artists were searched in 24 hours

When the Artist was never searched and 70 or more Artists were searched in the last 24 hours, whatever started those searches (ConcertSearch.CountSince), SearchNewConcertsOnFirstFollow SHALL NOT run SearchNewConcerts and SHALL succeed, so the announced follow is not processed again. The Artist stays never searched and due since it was followed, so a daily run, which this limit does not hold back, takes it when its turn comes. The number is a default, configurable per environment.

#### Scenario: New fan

- **WHEN** 21 Artists were searched in the last 24 hours and a fan follows 25 never-searched Artists
- **THEN** 25 searches start at once

#### Scenario: Many searches already

- **WHEN** 70 Artists were searched in the last 24 hours, a fan follows a never-searched Artist, and 10 other Artists are due
- **THEN** no search starts now, the follow stays stored, and the next daily run searches the Artist

#### Scenario: Number of searches unreadable

- **WHEN** the searches of the last 24 hours cannot be counted
- **THEN** SearchNewConcertsOnFirstFollow fails, no search starts, and the announced follow is processed again
