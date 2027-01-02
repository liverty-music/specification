# components/entity/artist/count-registered-since Specification

## Purpose

Counts the Artists registered since a moment, so that a name search can stop registering new ones when many were registered already.

## Requirements

### Requirement: CountRegisteredSince counts the new Artists since a moment

CountRegisteredSince SHALL return how many Artists were registered at or after the given moment, by the time in their ids, whoever or whatever registered them. It SHALL return 0 when there is none.

#### Scenario: Artists before and after

- **WHEN** CountRegisteredSince is asked for 12:00 and Artists were registered at 11:59, 12:00 and 12:30
- **THEN** it returns 2

#### Scenario: Nothing registered

- **WHEN** every Artist was registered before the moment
- **THEN** it returns 0
