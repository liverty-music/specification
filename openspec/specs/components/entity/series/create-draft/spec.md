# Series.CreateDraft

## Purpose

Stores a new first-party Series together with its dates, each a DRAFT Event whose EventDraft holds the prepared details and performers; a date that names a discovered Event prepares that Event.

## Requirements

### Requirement: Draft stored whole

CreateDraft SHALL store the first-party Series with its Organizer, title, type, source page, description and visibility, and its Events, each DRAFT with its details in an EventDraft, each with its per-account limit, 4 when none is given, and each with the given performers, all or none of them.

#### Scenario: Draft with two events

- **WHEN** a draft with two events and one performer is created, one event with a per-account limit of 2 and one without
- **THEN** the Series and two DRAFT Events, each with the performer, are stored, with per-account limits of 2 and 4

### Requirement: CreateDraft stores nothing when it fails

CreateDraft SHALL fail with InvalidArgument when a per-account limit breaks the Event rules, with FailedPrecondition when a referenced Organizer, Venue or Artist does not exist, and with AlreadyExists when a Series with the given id already exists; in every failure it stores nothing, so no Event is added to an existing Series.

#### Scenario: Limit above one admission code

- **WHEN** an event is given a per-account limit of 11
- **THEN** CreateDraft fails with InvalidArgument and stores nothing

#### Scenario: Unknown venue

- **WHEN** an event refers to a Venue that does not exist
- **THEN** CreateDraft fails with FailedPrecondition and stores nothing

#### Scenario: Id already taken

- **WHEN** CreateDraft is called with the id of a Series that already exists
- **THEN** it fails with AlreadyExists, stores nothing, and the existing Series keeps exactly the Events it had

### Requirement: A date that is a discovered event prepares that event

CreateDraft SHALL take, for each event that is new or DRAFT, an optional discovered Event it is. For such a date it SHALL give that Event the EventDraft and store no other Event. The named Event SHALL be a discovered Event without an EventDraft at the date's Venue and local date; otherwise CreateDraft SHALL fail with FailedPrecondition, storing nothing.

#### Scenario: Discovered event prepared

- **WHEN** a date starting at 18:00 names the discovered Event D, which has no start time, at the same Venue and date
- **THEN** D has an EventDraft starting at 18:00, D's own start time stays unknown, and no Event is added

#### Scenario: Event another Organizer prepares

- **WHEN** a date names a discovered Event that already has an EventDraft
- **THEN** it fails with FailedPrecondition and stores nothing

#### Scenario: Event of another day

- **WHEN** a date names a discovered Event on another local date or at another Venue
- **THEN** it fails with FailedPrecondition and stores nothing

### Requirement: A date never adds a second event for one concert

When a date would break the identity rule (Event, "Event identity is venue, date and start time") beside any Event, whether it was found by discovery, is being prepared by any Organizer, is PUBLISHED or is CANCELLED, CreateDraft SHALL fail with FailedPrecondition and store nothing. The failure SHALL NOT say who prepares the other Event.

#### Scenario: Discovered event not named

- **WHEN** a date starts at 18:00 where a discovered Event has no start time, and does not name it
- **THEN** it fails with FailedPrecondition and stores nothing

#### Scenario: Another show of the day

- **WHEN** a date starts at 18:00 where a discovered Event starts at 13:00, and does not name it
- **THEN** a new DRAFT Event is stored

#### Scenario: Another Organizer prepares it

- **WHEN** a date has the Venue, date and start time of an Event another Organizer prepares
- **THEN** it fails with FailedPrecondition and stores nothing
