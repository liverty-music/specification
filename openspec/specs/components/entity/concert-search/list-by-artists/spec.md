# components/entity/concert-search/list-by-artists Specification

## Purpose

Returns the ConcertSearches of many Artists in one read, so that a daily run can order the Artists by the time since when a search is due.

## Requirements

### Requirement: ListByArtists returns the search of each given Artist that has one

ListByArtists SHALL return the ConcertSearch of every given Artist that has one, in no guaranteed order. An Artist never searched SHALL have no entry. For no Artists it SHALL return an empty list.

#### Scenario: One Artist never searched

- **WHEN** ListByArtists is called for two searched Artists and one never searched
- **THEN** it returns the two ConcertSearches

#### Scenario: No Artists

- **WHEN** ListByArtists is called with no Artist
- **THEN** it returns an empty list
