# components/entity/concert-search/count-since Specification

## Purpose

Counts the Artists searched since a moment, so that a follow can wait for the daily run when many were searched already.

## Requirements

### Requirement: CountSince counts the searches since a moment

CountSince SHALL return how many ConcertSearches have a search time at or after the given moment, whatever their status and whatever started them. It SHALL return 0 when there is none.

#### Scenario: Searches before and after

- **WHEN** CountSince is asked for 10 January at 18:00 and the search times are 9 January at 18:00, 10 January at 18:00 and 11 January at 09:00
- **THEN** it returns 2

#### Scenario: Nothing searched

- **WHEN** every search time is before the moment
- **THEN** it returns 0
