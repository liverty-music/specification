# components/usecase/concert/list-by-place Specification

## Purpose

ConcertUseCase.ListByPlace shows a member of an Organizer the discovered Concerts at a place on a date, so that the member can say whether the date they are preparing is one of them.

## Requirements

### Requirement: Discovered concerts at a place on a date

ListByPlace SHALL take a place id and a local date and return the discovered Concerts, with their Series, performers, listed venue name and times, at the Venue holding the place id (Venue.GetByPlaceID) on that date (Concert.FindEventsByVenueAndDate, Concert.ListByIDs), earliest first, a Concert without a start time last. It SHALL return an empty list when no Venue holds the place id or no such Concert exists, and SHALL fail with InvalidArgument when the place id or the date is missing.

#### Scenario: Concert without a start time

- **WHEN** a discovered Concert of go!go!vanillas without a start time is at Zepp Sapporo on 2026-10-16 and the member asks for that place and date
- **THEN** it is returned with its Series title and performers

#### Scenario: Place no Venue holds

- **WHEN** no Venue holds the place id
- **THEN** an empty list is returned

#### Scenario: Date missing

- **WHEN** no date is given
- **THEN** ListByPlace fails with InvalidArgument

### Requirement: Concerts an Organizer already holds are left out

ListByPlace SHALL NOT return a Concert whose Event has an EventDraft, nor a PUBLISHED or CANCELLED one.

#### Scenario: Concert another Organizer prepares

- **WHEN** the only discovered Concert there has an EventDraft
- **THEN** an empty list is returned
