# Concert.Create

## Purpose

Stores one or more Concerts under Series that already exist, adding each as a new Event or merging it into the Event already at the same slot, and links their performers.

## Requirements

### Requirement: Create merges into an existing slot

Create SHALL store each Concert in the Event it names, or else in the Event at its Venue and date that has its start time, as its own or its EventDraft's (two unknown ones are the same), or else in a new Event. An existing Event that is not PUBLISHED or CANCELLED SHALL keep its id and EventDraft and gain the Concert's performers; in the catalog, only its unknown start and open time SHALL be filled, a known time never overwritten. Concerts in one call that share a slot SHALL be stored once.

#### Scenario: New slot

- **WHEN** no Event exists at Venue V on 2026-06-01 at 18:00
- **THEN** Create stores a new Event there with the Concert's performers

#### Scenario: Time fans see beside a prepared one
- **WHEN** Event E shows 13:00 to fans, its EventDraft starts at 18:00, and a Concert at 13:00 is created there
- **THEN** Event E gains the Concert's performers and no second Event is stored

#### Scenario: Existing slot keeps its id

- **WHEN** an Event with id E exists at V on 2026-06-01 at 18:00 and a Concert with another id is created at that slot
- **THEN** Event E is kept and no second Event is stored

#### Scenario: Known open time is not overwritten

- **WHEN** the existing Event opens at 17:00 and the created Concert has no open time
- **THEN** the Event still opens at 17:00

#### Scenario: Unknown open time is filled

- **WHEN** the existing Event has no open time and the created Concert opens at 17:00
- **THEN** the Event opens at 17:00

#### Scenario: Different start time is a new event

- **WHEN** an Event exists at V on 2026-06-01 at 13:00 and a Concert starting at 18:00 is created there
- **THEN** a second Event starting at 18:00 is stored

### Requirement: Create refuses a concert for a published or cancelled event

When the existing Event that Create would store a Concert in is PUBLISHED or CANCELLED, Create SHALL instead fail with Unavailable and store nothing.

#### Scenario: Slot held by a first-party event

- **WHEN** a PUBLISHED Event of a first-party Series holds V on 2026-06-01 at 18:00 and a Concert of another Artist is created at that slot
- **THEN** Create fails with Unavailable, the Event keeps its times and performers, and nothing is stored

### Requirement: Create reports newly announced concerts

Create SHALL return the ids of Events that are new in the catalog, together with the ids of existing Events to which one of the Concerts' performers was newly added. An Event that already had every given performer SHALL NOT be returned. The returned ids SHALL be unique.

#### Scenario: Co-headliner found later

- **WHEN** Artist B is created at an existing Event where only Artist A performs
- **THEN** Create returns that Event's id

#### Scenario: Repeated create

- **WHEN** the same Concert with the same performer is created twice
- **THEN** the second Create returns no ids

#### Scenario: Prepared event found by discovery

- **WHEN** a Concert is stored in an Event that was not in the catalog
- **THEN** Create returns that Event's id

### Requirement: Create is all or nothing

Create SHALL store all given Concerts and their performers together or none of them. It SHALL fail with InvalidArgument when a Concert has no id, no Venue, no Series or no performer, and with FailedPrecondition when a referenced Series, Venue or Artist does not exist.

#### Scenario: Unknown series
- **WHEN** one Concert refers to a Series that does not exist
- **THEN** Create fails with FailedPrecondition and stores nothing

#### Scenario: No performer
- **WHEN** a Concert has no performer
- **THEN** Create fails with InvalidArgument and stores nothing

### Requirement: New concerts are announced per artist and series

For each Series and each Artist newly listed by this call at one or more Events of that Series, Create SHALL announce the new concerts as created (Concert.Created) once, carrying those Concerts: the Events new in the catalog, and the existing Events to which the Artist was newly added. An Artist already performing at every returned Event of the Series SHALL NOT be announced for it, and a call that returns no Event id SHALL announce nothing.

#### Scenario: Three new events of one tour

- **WHEN** Create stores three new Events of one Series, each performed by Artist A
- **THEN** one announcement for Artist A is made, carrying the three Concerts

#### Scenario: Co-headliner found later

- **WHEN** Artist B is created at an existing Event where only Artist A performs
- **THEN** one announcement for Artist B is made, carrying that Concert, and nothing is announced for Artist A

#### Scenario: Repeated create

- **WHEN** the same Concert with the same performer is created twice
- **THEN** the second Create announces nothing

### Requirement: New-concert announcements are stored together with the concerts

Each announcement of new concerts that Create makes (Concert.Created) SHALL be made together with the change: all are stored or none is. When one cannot be recorded, Create SHALL fail with Unavailable and store nothing.

#### Scenario: Announcement cannot be recorded

- **WHEN** Create would store a new Event and the announcement cannot be recorded
- **THEN** Create fails with Unavailable and stores nothing

### Requirement: A Concert brings an Event outside the catalog into it

When Create stores a Concert in an existing Event that is not in the catalog, the Event SHALL take the Concert's Series, listed venue name and times, which brings it into the catalog.

#### Scenario: Event an Organizer prepares

- **WHEN** an Event with id E at V on 2026-06-01 has only an EventDraft starting at 18:00, and a Concert at 18:00 with Artist A is created there
- **THEN** E is in the catalog under the Concert's Series with A as performer, its EventDraft is unchanged, and no second Event is stored

#### Scenario: Named event

- **WHEN** a Concert without a start time names the Event E, which has only an EventDraft starting at 18:00
- **THEN** E is in the catalog without a start time and its EventDraft still starts at 18:00

### Requirement: Create stores nothing where a new Event cannot be

Create SHALL fail with Unavailable and store nothing, so that a caller that looks the Events up again decides anew, when storing a new Event would break the identity rule (Event, "Event identity is venue, date and start time").

#### Scenario: Known start beside an unknown start

- **WHEN** an Event exists at V on 2026-06-01 with no start time and a Concert starting at 18:00 is created there without naming it
- **THEN** Create fails with Unavailable and stores nothing
