# components/entity/event-draft Specification

## Purpose

An EventDraft is what an Organizer has prepared for an Event and no fan sees yet: the Series it will be published in and the times, listed venue name, performers and per-account limit it will be published with. It belongs to the Event itself, so a concert that discovery has found and an Organizer is preparing is one Event. Publishing turns the EventDraft into the Event's own details; discarding it leaves what discovery found.

| attribute | meaning | constraint |
|-----------|---------|------------|
| event | the Event being prepared | required; an Event has at most one EventDraft |
| series | the first-party Series the Event will be published in | required |
| listed venue name | the venue name as the member saw it | required, 1–255 characters |
| start time | performance start | optional, a time of day on the Event's local date in its Venue's time zone; absent means unknown |
| open time | doors open | optional, a time of day like the start time |
| per-account limit | most tickets one account may hold for the Event once published | 1 to 10; 4 when not given |
| performers | the Artists who will perform | zero or more; publishing requires at least one |

```mermaid
erDiagram
  Event ||--o| EventDraft : "is prepared as"
  Series ||--o{ EventDraft : "will publish"
  EventDraft }o--o{ Artist : "will be performed by"
```

## Requirements

### Requirement: One Organizer prepares an Event at a time

An Event SHALL have at most one EventDraft, and SHALL have none once it is PUBLISHED or CANCELLED. An EventDraft's Series SHALL be first-party.

#### Scenario: Event another Organizer prepares

- **WHEN** an Event has an EventDraft of one Organizer's Series
- **THEN** it cannot get an EventDraft of another Series

#### Scenario: Published event

- **WHEN** an Event is PUBLISHED
- **THEN** it cannot get an EventDraft

### Requirement: Fans never see an EventDraft

What an EventDraft holds SHALL be visible only to its Organizer and to admins until it is published, with one exception for its start time when it is discarded ("Discarding keeps what discovery found"). An Event that is in the catalog SHALL be shown to fans with its own Series, listed venue name, times and performers, whatever its EventDraft holds.

#### Scenario: Organizer knows a start time fans do not

- **WHEN** a discovered Event has no start time and its EventDraft starts at 18:00
- **THEN** fans see the Event without a start time

### Requirement: Publishing applies the EventDraft

When an EventDraft is published, the Event SHALL take its Series, listed venue name, per-account limit and performers, and its start time and open time where the EventDraft has them; a time the EventDraft does not have SHALL stay as the Event has it. The Event's former listed venue name SHALL be kept among its other listed venue names, and its former performers SHALL stay performers. The Event keeps its id, and the EventDraft is gone.

#### Scenario: Start time differs

- **WHEN** a discovered Event starts at 18:00 and its EventDraft starting at 18:30 is published
- **THEN** the Event starts at 18:30 and has no EventDraft

#### Scenario: Organizer gave no start time

- **WHEN** a discovered Event starts at 18:00 and its EventDraft without a start time is published
- **THEN** the Event still starts at 18:00

#### Scenario: Co-performer found by discovery

- **WHEN** discovery found Artists A and B at the Event and the EventDraft names only A
- **THEN** A and B both perform at the published Event

### Requirement: Discarding keeps what discovery found

When an EventDraft is discarded, the Event SHALL be removed when it is not in the catalog. When it is in the catalog, the Event SHALL stay with its id, its details and its TicketJourneys, and the EventDraft SHALL go together with the Event's TicketStocks and Scanners.

#### Scenario: Discovered event no longer prepared

- **WHEN** the EventDraft of a discovered Event that fans track and that has a TicketStock is discarded
- **THEN** the Event and the TicketJourneys remain and the TicketStock is gone

#### Scenario: Event only the Organizer knew

- **WHEN** the EventDraft of an Event that is not in the catalog is discarded
- **THEN** the Event is removed

### Requirement: Discarding never breaks the identity rule

When an Event without its discarded EventDraft would break the identity rule beside another Event (Event, "Event identity is venue, date and start time"), judged after everything else the same call changes, the Event SHALL take the EventDraft's start time, so that discarding never fails and never removes a concert fans see.

#### Scenario: Another show prepared beside it

- **WHEN** a discovered Event without a start time has an EventDraft at 18:00, another Event at the same Venue and date starts at 13:00, and the EventDraft is discarded
- **THEN** the discovered Event stays, starts at 18:00 and keeps its TicketJourneys
