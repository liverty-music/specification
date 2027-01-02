# components/usecase/concert/search-new-concerts-on-first-follow Specification

## Purpose
ConcertUseCase.SearchNewConcertsOnFirstFollow starts the first concert search for an Artist when a fan's new follow of it is announced and the Artist has never been searched, so the concerts of a newly followed Artist reach the catalog without waiting for the daily search.

## Requirements

### Requirement: Runs for each announced follow

SearchNewConcertsOnFirstFollow SHALL run once for each new Follow that Follow.Follow announces, with the followed Artist. A follow that is not announced starts nothing here; Follow.Follow states when a follow is announced.

#### Scenario: Follow announced

- **WHEN** a fan's new Follow of an Artist is announced
- **THEN** SearchNewConcertsOnFirstFollow runs for that Artist

### Requirement: Only a never-searched Artist is searched

SearchNewConcertsOnFirstFollow SHALL read the Artist's ConcertSearch (ConcertSearch.GetByArtistID). When the Artist has never been searched (NotFound), it SHALL run SearchNewConcerts for the Artist, unless "No search on a follow once 70 Artists were searched in 24 hours" holds it back. When a ConcertSearch exists, whatever its status, it SHALL start no search and succeed. Follows of one never-searched Artist announced together may each run it; SearchNewConcerts stores no concert twice.

#### Scenario: Artist never searched

- **WHEN** SearchNewConcertsOnFirstFollow runs for an Artist with no ConcertSearch and 21 Artists were searched in the last 24 hours
- **THEN** SearchNewConcerts runs for the Artist

#### Scenario: Artist searched before

- **WHEN** SearchNewConcertsOnFirstFollow runs for an Artist that has a ConcertSearch
- **THEN** no search starts and SearchNewConcertsOnFirstFollow succeeds

### Requirement: A failure is retried without affecting the follow

When the ConcertSearch cannot be read for a reason other than NotFound, SearchNewConcertsOnFirstFollow SHALL fail without searching, and when SearchNewConcerts fails, SearchNewConcertsOnFirstFollow SHALL fail with that error, so the announced follow is processed again. A retry after SearchNewConcerts has recorded the Artist's ConcertSearch SHALL start no search, because the Artist has then been searched. The Follow has already been stored and answered, and no failure here SHALL change it.

#### Scenario: Search history unreadable

- **WHEN** reading the Artist's ConcertSearch fails with an error other than NotFound
- **THEN** SearchNewConcertsOnFirstFollow fails, no search starts, and the announced follow is processed again

#### Scenario: Search fails

- **WHEN** the Artist has never been searched and SearchNewConcerts fails
- **THEN** SearchNewConcertsOnFirstFollow fails and the announced follow is processed again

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
