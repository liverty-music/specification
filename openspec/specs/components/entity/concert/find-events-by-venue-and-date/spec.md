# Concert.FindEventsByVenueAndDate

## Purpose

Finds the Events already held at any of the given Venue and local date pairs, with the fields needed to decide identity and parentage.

## Requirements

### Requirement: Events at venue and date pairs

FindEventsByVenueAndDate SHALL return each Event whose Venue and local date equal one of the given pairs, once, with its id, Series, Venue, listed venue name, other listed venue names, local date, identifying start time (Event, "The start time that counts for identity") and own start time, publish state and performing Artists, and whether it is in the catalog. Given no pairs, or when no Event matches, it SHALL return an empty list without error.

#### Scenario: Both start times returned
- **WHEN** a discovered Event at V shows 13:00 and its EventDraft starts at 18:00
- **THEN** it is returned with the identifying start time 18:00 and its own start time 13:00

#### Scenario: Two shows on one date

- **WHEN** Venue V has Events on 2026-06-01 at 13:00 and 18:00 and the pair (V, 2026-06-01) is given
- **THEN** both Events are returned

#### Scenario: No match

- **WHEN** no Event is held at any given pair
- **THEN** an empty list is returned

#### Scenario: Performers returned

- **WHEN** Artists A and B perform at the Event at V on 2026-06-01
- **THEN** that Event is returned with A and B as its performers

#### Scenario: Organizer's event returned with its publish state

- **WHEN** the Event at V on 2026-06-01 belongs to an Organizer's Series and is CANCELLED
- **THEN** it is returned with the publish state CANCELLED

### Requirement: An Event outside the catalog is returned with its EventDraft's details

An Event that is not in the catalog SHALL be returned with its EventDraft's start time, listed venue name and performers. A returned start time that fans do not see SHALL be marked.

#### Scenario: Event only an Organizer prepares

- **WHEN** V has an Event on 2026-06-01 with only an EventDraft starting at 18:00 performed by Artist A
- **THEN** that Event is returned as not in the catalog, starting at 18:00
