# components/entity/series/update Specification

## Purpose
Applies an Organizer's edit to a first-party Series in one step: its authored attributes, its DRAFT Events and performers, and the times of its PUBLISHED Events.

## Requirements

### Requirement: Apply the edit whole

Update SHALL take a Series, its title, type, source page, description and visibility, its performers, and a list of events, each with a Venue, a local date, an optional start time, an optional open time, an optional per-account limit and, for an existing Event, that Event's id. Together or not at all with the rest of the edit, it SHALL set the Series' title, type, source page, description and visibility, leaving its Organizer and cover image unchanged.

#### Scenario: Series details changed

- **WHEN** a Series is updated with the new title "Summer Tour 2027"
- **THEN** its title is "Summer Tour 2027", and its Organizer and cover image are unchanged

### Requirement: Update adds, changes and discards DRAFT Events

Together with the rest of the edit, or not at all, Update SHALL:
- add each event given without an id as a new DRAFT Event with the given performers and the given per-account limit or 4;
- set the Venue, date, times, per-account limit and performers of each given DRAFT Event in its EventDraft;
- discard the EventDraft of each DRAFT Event of the given Series that is not given.

#### Scenario: Draft date removed

- **WHEN** a Series with two DRAFT Events is updated with only one of them
- **THEN** the Series has only that DRAFT Event

#### Scenario: Date added to a published tour

- **WHEN** a Series with one PUBLISHED Event is updated with that Event and a new event without an id
- **THEN** the new event is stored as a DRAFT Event with the given performers, and the PUBLISHED Event keeps its Venue and date

#### Scenario: Draft limit changed

- **WHEN** a DRAFT Event with a per-account limit of 4 is given a limit of 2
- **THEN** its per-account limit is 2

### Requirement: Update changes only times and performers of a PUBLISHED Event

Together with the rest of the edit, or not at all, Update SHALL set the open time and start time of each given PUBLISHED Event and the performers of its Concert, leaving its Venue, date and per-account limit unchanged.

#### Scenario: Doors-open time corrected

- **WHEN** a PUBLISHED Event is given with a new open time
- **THEN** its open time changes and its Venue and date do not

#### Scenario: Guest performer added after publish

- **WHEN** a PUBLISHED Event is given with one more performer
- **THEN** the performers of the Event's Concert include the added Artist, and its Venue and date do not change

#### Scenario: Published limit kept

- **WHEN** a PUBLISHED Event with a per-account limit of 4 is given a limit of 2
- **THEN** its per-account limit stays 4

### Requirement: A rejected edit changes nothing

Update SHALL fail with InvalidArgument, changing nothing, when a per-account limit breaks the Event rules, and with FailedPrecondition, changing nothing, when the given Series does not exist or is not first-party, or when a given id is not an Event of the Series.

#### Scenario: Event of another series

- **WHEN** a given id belongs to an Event of another Series
- **THEN** Update fails with FailedPrecondition and nothing changes

### Requirement: An Event takes the slot of its new start time

When the start time of a given PUBLISHED Event changes, the Event SHALL take its new start time, keeping its id. The event may name a discovered Event at its Venue and date that is the same concert; that Event SHALL be merged into this one (Concert.Merge). When the new start time would break the identity rule beside any other Event, Update SHALL fail with FailedPrecondition and change nothing.

#### Scenario: Start time announced

- **WHEN** a PUBLISHED Event with no start time is given the start time 18:00 and no other Event is at its Venue and date
- **THEN** the Event starts at 18:00 and keeps its id

#### Scenario: Discovered event at the new slot

- **WHEN** a PUBLISHED Event E is given 18:00, naming D, and a discovered Event D that fans track is at E's Venue and date at 18:00
- **THEN** E starts at 18:00 with its id kept, those fans track E, and D is gone

#### Scenario: First-party event at the new slot

- **WHEN** the new slot of a PUBLISHED Event holds an Event of another first-party Series
- **THEN** Update fails with FailedPrecondition and nothing changes

#### Scenario: Discovered event not named

- **WHEN** a PUBLISHED Event is given 18:00 where a discovered Event starts at 18:00, without naming it
- **THEN** Update fails with FailedPrecondition and nothing changes

### Requirement: A date that is a discovered event prepares that event

Update SHALL take, for each event that is new or DRAFT, an optional discovered Event it is. It SHALL give that Event the EventDraft and store no other. The named Event SHALL be a discovered Event without an EventDraft at the date's Venue and local date; otherwise Update SHALL fail with FailedPrecondition, storing nothing. When the date is already a DRAFT Event of the Series, that Event SHALL be merged into the named one (Concert.Merge), so its TicketStocks and TicketSales stay with the date.

#### Scenario: Discovered event prepared

- **WHEN** a date starting at 18:00 names the discovered Event D, which has no start time, at the same Venue and date
- **THEN** D has an EventDraft starting at 18:00, D's own start time stays unknown, and no Event is added

#### Scenario: Event another Organizer prepares

- **WHEN** a date names a discovered Event that already has an EventDraft
- **THEN** it fails with FailedPrecondition and stores nothing

#### Scenario: Event of another day

- **WHEN** a date names a discovered Event on another local date or at another Venue
- **THEN** it fails with FailedPrecondition and stores nothing

#### Scenario: Date with ticket stocks turns out to be a discovered event

- **WHEN** a DRAFT Event with a TicketStock is given naming the discovered Event D at its Venue and date
- **THEN** D is the DRAFT Event of the Series with that TicketStock, and the former Event is gone

### Requirement: A date never adds a second event for one concert

When a date would break the identity rule (Event, "Event identity is venue, date and start time") beside any Event, whether it was found by discovery, is being prepared by any Organizer, is PUBLISHED or is CANCELLED, Update SHALL fail with FailedPrecondition and store nothing. The failure SHALL NOT say who prepares the other Event.

#### Scenario: Discovered event not named

- **WHEN** a date starts at 18:00 where a discovered Event has no start time, and does not name it
- **THEN** it fails with FailedPrecondition and stores nothing

#### Scenario: Another show of the day

- **WHEN** a date starts at 18:00 where a discovered Event starts at 13:00, and does not name it
- **THEN** a new DRAFT Event is stored

#### Scenario: Another Organizer prepares it

- **WHEN** a date has the Venue, date and start time of an Event another Organizer prepares
- **THEN** it fails with FailedPrecondition and stores nothing

### Requirement: A discovered event left out of the edit stays in the catalog

When Update discards the EventDraft of a DRAFT Event that is not given and that Event is in the catalog, the Event SHALL stay there with what discovery found (EventDraft, "Discarding keeps what discovery found").

#### Scenario: Discovered event dropped from the series

- **WHEN** a Series is updated without its DRAFT Event that discovery also found
- **THEN** the Series no longer has the Event, and fans still see it as discovery found it

### Requirement: A discovered event being prepared keeps its Venue and date

Update SHALL fail with FailedPrecondition, changing nothing, when it would change the Venue or date of a DRAFT Event that is in the catalog.

#### Scenario: Venue of a discovered event being prepared

- **WHEN** a DRAFT Event that is in the catalog is given with another Venue
- **THEN** Update fails with FailedPrecondition and nothing changes
