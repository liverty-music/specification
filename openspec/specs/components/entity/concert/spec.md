# Concert

## Purpose

A Concert is the music kind of Event: one Event in the catalog together with the Artists who perform at it. Everything else - Series, venue, date and times - belongs to the Event it extends; title, type and source page come from the Event's Series. Another kind of event, such as a fan club event, is a type of its own that extends an Event in the same way.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | identifier shared with the Event it extends | required |
| event | the Event it extends: its Series, venue, listed venue name, local date, start and open time | required; its venue is absent only on a discovery preview |
| artists | the Artists performing | at least 1 |
| publish state | the Event's publish state in the catalog | absent on a discovered concert, also while an Organizer prepares it |

Events announced about it:

| event | announced by | carries |
|-------|--------------|---------|
| Concert.Created | Concert.Create, Series.PublishEvents | one Artist and its new Concerts in one Series |

```mermaid
erDiagram
  Event ||--o| Concert : "is extended by"
  Concert }o--o{ Artist : "performed by"
```

## Requirements

### Requirement: A concert is exactly one event

A Concert SHALL be exactly one Event: it carries the Event's id, venue, listed venue name, date, times and publish state, and adds only the embedded Series and the performing Artists. A Concert SHALL have no title or source page of its own; they are read from its Series.

#### Scenario: Title comes from the series
- **WHEN** a Concert belongs to a Series titled "ARENA TOUR 2026"
- **THEN** the Concert's title is "ARENA TOUR 2026"

#### Scenario: Concert id is its event id
- **WHEN** a Concert extends the Event with id E
- **THEN** the Concert's id is E

#### Scenario: Cancelled date of a published tour
- **WHEN** a Concert extends a CANCELLED Event of a Series whose other Events are PUBLISHED
- **THEN** the Concert's publish state is CANCELLED

### Requirement: A concert has at least one performer

A Concert SHALL carry at least one performing Artist, and the same Artist SHALL appear at most once among its performers. The order of performers is not meaningful.

#### Scenario: Co-headlined concert
- **WHEN** two Artists perform at the same Event
- **THEN** the Concert lists both Artists as performers, each once

### Requirement: Earliest concert of a set

The earliest Concert of a set SHALL be the one with the earliest local date; on the same date a known start time comes before an unknown one and an earlier start before a later one; any remaining tie is broken by the smaller id. An empty set has no earliest Concert.

#### Scenario: Known start precedes unknown start on the same date
- **WHEN** two Concerts share a date, one starting at 18:00 and one with no start time
- **THEN** the earliest is the one starting at 18:00

#### Scenario: Earlier date wins regardless of time
- **WHEN** one Concert is on 2026-05-01 with no start time and another on 2026-05-02 at 12:00
- **THEN** the earliest is the one on 2026-05-01

#### Scenario: Empty set
- **WHEN** the set of Concerts is empty
- **THEN** there is no earliest Concert

### Requirement: Fan visibility follows the event

A Concert SHALL be visible to fans exactly when its Event is publicly visible (see Event).

#### Scenario: Concert of an unlisted Organizer series
- **WHEN** a Concert's Series is a first-party Series with visibility UNLISTED
- **THEN** the Concert is not visible to fans

#### Scenario: Cancelled date of a public series
- **WHEN** a Concert's Event is CANCELLED and its Series' other Events are PUBLISHED and PUBLIC
- **THEN** that Concert is not visible to fans

### Requirement: Proximity of a venue to a home area

A Concert's proximity to a home area SHALL be classified, in this order: AWAY when there is no home area or no venue; HOME when the venue's admin area equals the home area's level-1 code; NEARBY when both the venue's coordinates and the home area's centroid are known and the great-circle distance between them is at most 200 km; AWAY otherwise.

#### Scenario: Same admin area is HOME
- **WHEN** the venue's admin area is JP-13 and the home area's level-1 code is JP-13
- **THEN** the proximity is HOME

#### Scenario: Admin area match wins over distance
- **WHEN** the venue's admin area equals the home area's level-1 code and the venue is 500 km from the centroid
- **THEN** the proximity is HOME

#### Scenario: Different admin area within 200 km is NEARBY
- **WHEN** the venue's admin area is JP-14, the home area's level-1 code is JP-13, and the venue is 30 km from the home area's centroid
- **THEN** the proximity is NEARBY

#### Scenario: Beyond 200 km is AWAY
- **WHEN** the admin areas differ and the venue is 500 km from the home area's centroid
- **THEN** the proximity is AWAY

#### Scenario: Venue coordinates unknown
- **WHEN** the admin areas differ and the venue has no coordinates
- **THEN** the proximity is AWAY

#### Scenario: Home centroid unknown
- **WHEN** the admin areas differ and the home area has no centroid
- **THEN** the proximity is AWAY

#### Scenario: No home area
- **WHEN** there is no home area
- **THEN** the proximity is AWAY

#### Scenario: No venue
- **WHEN** the Concert has no venue
- **THEN** the proximity is AWAY

### Requirement: An Event outside the catalog is not a concert

An Event that is not in the catalog (Event, "In the catalog") SHALL NOT be a Concert: every Concert operation on the catalog SHALL treat its id as matching no Concert. An Event in the catalog SHALL be a Concert with its catalog details, whether or not it has an EventDraft. Only the operations that decide whether two records are one concert (Concert.FindEventsByVenueAndDate, Concert.FindEventsByArtistAndDate, Concert.Create and Concert.Merge) SHALL take Events outside the catalog into account.

#### Scenario: Prepared event not returned by id

- **WHEN** Concert.ListByIDs is given the id of an Event only its Organizer knows
- **THEN** that id is left out as unknown

#### Scenario: Discovered event being prepared

- **WHEN** Concert.ListByIDs is given the id of a discovered Event with an EventDraft
- **THEN** the Concert is returned with what discovery found, and nothing of the EventDraft

#### Scenario: Discovery finds a prepared event

- **WHEN** discovery finds a concert at the Venue, date and start time of an Event only its Organizer knows
- **THEN** that Event is found and no second Event is stored
