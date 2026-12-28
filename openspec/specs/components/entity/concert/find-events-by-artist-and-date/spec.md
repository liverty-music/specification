# Concert.FindEventsByArtistAndDate

## Purpose

Finds the Events at which an Artist already performs on any of the given local dates, with the fields needed to decide identity and parentage.

## Requirements

### Requirement: Events of an artist on dates

FindEventsByArtistAndDate SHALL return each Event on one of the given dates whose performers, or whose EventDraft's performers, include the Artist, once, with its id, Series, Venue, listed venue name, other listed venue names, local date, identifying start time (Event, "The start time that counts for identity") and own start time, publish state and performing Artists and whether it is in the catalog. With no Artist, no date or no match, it SHALL return an empty list.

#### Scenario: Artist performs on one of the dates

- **WHEN** the Artist performs on 2026-06-01 and the dates are 2026-06-01 and 2026-06-02
- **THEN** the 2026-06-01 Event is returned

#### Scenario: Other artist's event on the date

- **WHEN** only another Artist performs on 2026-06-01
- **THEN** an empty list is returned

#### Scenario: Other listed venue names returned

- **WHEN** the Artist's Event on 2026-06-01 is listed as "京セラドーム大阪" and also under "Kyocera Dome Osaka"
- **THEN** it is returned with both names

#### Scenario: Shared bill returned with its performers

- **WHEN** the Artist and another Artist perform at an Event of an Organizer's PUBLISHED Series on 2026-06-01
- **THEN** it is returned with both Artists as performers and its publish state PUBLISHED

### Requirement: An Event outside the catalog is returned with its EventDraft's details

An Event that is not in the catalog SHALL be returned with its EventDraft's start time, listed venue name and performers. A returned start time that fans do not see SHALL be marked.

#### Scenario: Event only an Organizer prepares

- **WHEN** the Artist performs on 2026-06-01 only according to an EventDraft starting at 18:00
- **THEN** that Event is returned as not in the catalog, starting at 18:00
