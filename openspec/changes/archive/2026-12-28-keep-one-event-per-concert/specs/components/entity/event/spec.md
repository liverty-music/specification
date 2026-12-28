## ADDED Requirements

### Requirement: In the catalog

An Event SHALL be in the catalog when it belongs to a discovered Series, or when it is PUBLISHED or CANCELLED. An Event SHALL always be in the catalog, have an EventDraft, or both; an Event with neither is removed. An Event that is not in the catalog SHALL have no start time, open time, listed venue name or performer of its own; those are in its EventDraft.

#### Scenario: Found by discovery only

- **WHEN** an Event belongs to a discovered Series and has no EventDraft
- **THEN** it is in the catalog

#### Scenario: Prepared before discovery finds it

- **WHEN** an Event has an EventDraft and discovery has not found it
- **THEN** it is not in the catalog

#### Scenario: Found and being prepared

- **WHEN** an Event belongs to a discovered Series and has an EventDraft
- **THEN** it is in the catalog and is one Event

### Requirement: The start time that counts for identity

An Event's identifying start time SHALL be its EventDraft's start time when it has an EventDraft with one, and its own start time otherwise.

#### Scenario: Organizer's start time counts

- **WHEN** a discovered Event has no start time and its EventDraft starts at 18:00
- **THEN** its identifying start time is 18:00

#### Scenario: Only discovery knows the start time

- **WHEN** a discovered Event starts at 18:00 and its EventDraft has no start time
- **THEN** its identifying start time is 18:00

### Requirement: An Event with an EventDraft is a DRAFT Event of its Series

An Event SHALL be a DRAFT Event of a first-party Series while it has an EventDraft of that Series, and counts among that Series' Events for the Series' Organizer. An Event of a discovered Series SHALL have no publish state in the catalog whether or not it has an EventDraft. Where a behavior of the catalog leaves out DRAFT Events, it leaves out the Events that are not in the catalog.

#### Scenario: Discovered event being prepared

- **WHEN** a discovered Event has an EventDraft
- **THEN** it is a DRAFT Event of the EventDraft's Series to its Organizer, and has no publish state in the catalog

### Requirement: A source with an EventDraft needs an unprepared target

When the source of a merge has an EventDraft, the target SHALL have none, SHALL be neither PUBLISHED nor CANCELLED, and SHALL be at the same Venue.

#### Scenario: Only one of the two is being prepared

- **WHEN** the source has an EventDraft and the target is a discovered Event at the same Venue without one
- **THEN** the source is mergeable into the target

#### Scenario: Two EventDrafts

- **WHEN** the source and the target each have an EventDraft
- **THEN** the merge is refused with FailedPrecondition

### Requirement: The last Event of a Series with a TicketSale needs a fitting target

When the source of a merge is the last Event of a discovered Series that has a TicketSale, the target SHALL be PUBLISHED or CANCELLED, or not in the catalog, so that it joins the source's Series (Concert.Merge); any other target would leave the sales on a Series without Events. When the target is PUBLISHED or CANCELLED, such a TicketSale stays with its Series, for no event, as after a deletion (Concert.Delete): the Organizer's own TicketSales are the ones fans need there.

#### Scenario: Discovered event into a published one

- **WHEN** the source is a discovered Event without an EventDraft and the target is PUBLISHED or CANCELLED
- **THEN** the source is mergeable into the target

#### Scenario: Last event of a series into one only its Organizer knows

- **WHEN** the source is the last Event of a discovered Series with a TicketSale, and the target is a DRAFT Event that is not in the catalog
- **THEN** the source is mergeable into the target

## MODIFIED Requirements

### Requirement: Event identity is venue, date and start time

Two Events SHALL NOT exist at the same Venue on the same local date unless both have a start time and share none, counting for each its own and its EventDraft's. A start time that is unknown may be any time of the day, so an Event with neither leaves no room for a second one. This SHALL hold for every Event, found by discovery, being prepared, PUBLISHED or CANCELLED. Series, performers and listed venue name SHALL play no part in identity.

#### Scenario: Matinee and evening shows are distinct

- **WHEN** two Events share Venue and date and start at 13:00 and 18:00
- **THEN** they are different Events

#### Scenario: Same slot under different series is one event

- **WHEN** two Events share Venue, date and start time 18:00 but were grouped under different Series
- **THEN** they are the same Event

#### Scenario: Second concert at the time fans see
- **WHEN** a discovered Event shows 13:00 to fans and its EventDraft starts at 18:00
- **THEN** no other Event at that Venue and date can start at 13:00 or at 18:00

#### Scenario: Two unknown start times collapse

- **WHEN** two Events share Venue and date and neither has a start time
- **THEN** they are the same Event

#### Scenario: Unknown start does not match a known start

- **WHEN** an Event starts at 18:00 and another Event at the same Venue and date would have no start time
- **THEN** the second Event cannot exist, because it may be the same performance

#### Scenario: Draft beside a discovered event

- **WHEN** a discovered Event starts at 18:00 and an Organizer prepares an Event at the same Venue and date starting at 18:00
- **THEN** a second Event cannot exist; the discovered Event is the one that is prepared

#### Scenario: Prepared event beside another show of the day

- **WHEN** a discovered Event starts at 13:00 and an Organizer prepares an Event at the same Venue and date starting at 18:00
- **THEN** both Events exist

### Requirement: Publish state of an event

In the catalog an Event SHALL be PUBLISHED or CANCELLED when it belongs to a first-party Series, and SHALL have no publish state when it belongs to a discovered Series. A new Event of a first-party Series SHALL start DRAFT. The only transitions SHALL be DRAFT to PUBLISHED and PUBLISHED to CANCELLED, the latter only while the Event is cancellable. A DRAFT Event SHALL NOT become CANCELLED; the EventDraft of a DRAFT Event that will not happen is discarded. CANCELLED SHALL be terminal.

#### Scenario: Discovered event has no publish state

- **WHEN** an Event belongs to a Series with no Organizer
- **THEN** it has no publish state

#### Scenario: New authored event is a draft

- **WHEN** an Event is added to a first-party Series
- **THEN** it is DRAFT

#### Scenario: Draft is not cancellable

- **WHEN** an Event is DRAFT
- **THEN** it cannot become CANCELLED

#### Scenario: Cancelled stays cancelled

- **WHEN** an Event is CANCELLED
- **THEN** it has no transition to DRAFT or PUBLISHED

### Requirement: Public visibility

An Event SHALL be publicly visible when its Series is not first-party, or when it is PUBLISHED and its first-party Series' visibility is PUBLIC. An Event that is not in the catalog, a CANCELLED Event, and any Event of an UNLISTED Series SHALL NOT be publicly visible. The Series here is the one the Event belongs to in the catalog, not its EventDraft's.

#### Scenario: Discovered event is visible

- **WHEN** an Event's Series has no Organizer
- **THEN** it is publicly visible

#### Scenario: Published event of a public series is visible

- **WHEN** an Event is PUBLISHED and its Series' visibility is PUBLIC
- **THEN** it is publicly visible

#### Scenario: Published event of an unlisted series is not visible

- **WHEN** an Event is PUBLISHED and its Series' visibility is UNLISTED
- **THEN** it is not publicly visible

#### Scenario: Draft date of a published tour is not visible

- **WHEN** a PUBLIC Series has one PUBLISHED Event and one DRAFT Event
- **THEN** only the PUBLISHED Event is publicly visible

#### Scenario: Cancelled date is not visible

- **WHEN** an Event is CANCELLED and its Series' visibility is PUBLIC
- **THEN** it is not publicly visible

#### Scenario: Discovered event being prepared stays visible

- **WHEN** a discovered Event gets an EventDraft of an UNLISTED Series
- **THEN** it is still publicly visible

### Requirement: What can change after publish

The start time and open time of a DRAFT Event SHALL be changeable. Its Venue and local date SHALL be changeable only while it is not in the catalog, because fans already see a discovered Event at its Venue and date. Once an Event is PUBLISHED, its Venue and local date SHALL NOT change; its open time SHALL be changeable; its start time SHALL be changeable, including from unknown to known, only while no TicketSale names the Event. A CANCELLED Event SHALL NOT change.

#### Scenario: Published venue is fixed

- **WHEN** an Event is PUBLISHED
- **THEN** its Venue and local date cannot change

#### Scenario: Doors-open time after publish

- **WHEN** an Event is PUBLISHED and a TicketSale names it
- **THEN** its open time can change

#### Scenario: Start time announced after publish

- **WHEN** an Event is PUBLISHED with no start time and no TicketSale names it
- **THEN** its start time can be set

#### Scenario: Start time on sale is fixed

- **WHEN** an Event is PUBLISHED and a TicketSale names it
- **THEN** its start time cannot change

#### Scenario: Cancelled event is fixed

- **WHEN** an Event is CANCELLED
- **THEN** none of its attributes can change

#### Scenario: Venue of a discovered event being prepared

- **WHEN** a DRAFT Event is in the catalog
- **THEN** its Venue and local date cannot change

#### Scenario: Venue of an event only the Organizer knows

- **WHEN** a DRAFT Event is not in the catalog
- **THEN** its Venue and local date can change

### Requirement: Mergeable into another event

An Event (the source) SHALL be mergeable into another Event (the target) only when every one of these holds; they are checked in this order, and the first that fails decides the refusal:

1. The two are different Events; otherwise the merge is refused with InvalidArgument.
2. The two have the same local date; otherwise the merge is refused with InvalidArgument.
3. The source is neither PUBLISHED nor CANCELLED; otherwise the merge is refused with FailedPrecondition.
4. "A source with an EventDraft needs an unprepared target" holds; otherwise the merge is refused with FailedPrecondition.
5. "The last Event of a Series with a TicketSale needs a fitting target" holds; otherwise the merge is refused with FailedPrecondition.

Apart from these, Venues and start times play no part: one concert may be listed at two Venues, and an Event without a start time is mergeable into one with a start time.

#### Scenario: Same venue and date

- **WHEN** a discovered Event without a start time and a discovered Event starting at 18:00 are at the same Venue on 2026-12-19, and the source is not the last Event of a Series with a TicketSale
- **THEN** the source is mergeable into the target

#### Scenario: Same event

- **WHEN** the source and the target are the same Event
- **THEN** the merge is refused with InvalidArgument

#### Scenario: Different date

- **WHEN** the source is on 2026-12-19 and the target on 2026-12-20 at the same Venue
- **THEN** the merge is refused with InvalidArgument

#### Scenario: Different venue

- **WHEN** a discovered Event listed at "日本ガイシホール" and one listed at "クロコくんホール" are on the same date at two Venues
- **THEN** the source is mergeable into the target

#### Scenario: First-party event

- **WHEN** the source is a PUBLISHED or CANCELLED Event of a first-party Series
- **THEN** the merge is refused with FailedPrecondition

#### Scenario: Last event of a series with a ticket sale

- **WHEN** the source is the last Event of its Series, that Series has a TicketSale, and the target is a discovered Event
- **THEN** the merge is refused with FailedPrecondition
