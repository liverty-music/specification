# Event

## Purpose

An Event is one performance at one Venue on one local date, at an optional start time. One performance is one Event: two Events exist at one Venue on one date only when both have a start time and share none, counting for each its own and its EventDraft's. An Event is in the catalog, where fans see it, when discovery has found it or an Organizer has published it; what an Organizer is still preparing for it is its EventDraft. An Event of a first-party Series has its own publish state: it starts DRAFT, is PUBLISHED, and may later be CANCELLED; the EventDraft of a DRAFT Event that will not happen is discarded. An Event is listed under the name its source gave and under every other name it has been listed by. An Event holds only what every kind of event has; what belongs to one kind lives in the type that extends it, such as the performing Artists of a Concert.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | event identifier | required |
| series | the engagement it belongs to in the catalog | present exactly when the Event is in the catalog |
| venue | where it happens | required |
| listed venue name | venue text as listed by the source or Organizer, normalized | optional, 1–255 characters; absent on an Event outside the catalog and on events stored before the name was kept |
| local date | calendar date at the venue | required; a date without a time of day |
| other listed venue names | the other names the performance has been listed under, kept when two sources or a review name the venue differently | zero or more, each 1–255 characters |
| start time | performance start | optional, a time of day on the local date in the Venue's time zone; absent means unknown |
| open time | doors open | optional, a time of day on the local date in the Venue's time zone; absent means unknown |
| publish state | DRAFT, PUBLISHED or CANCELLED | first-party only, and DRAFT while the Organizer prepares the Event; absent on a discovered Event in the catalog |
| per-account limit | most tickets one account may hold for the event, across every TicketSale, SeatType and official resale | first-party only; 1 to 10; 4 when not given |

Events announced about it:

| event | announced by | carries |
|-------|--------------|---------|
| Event.Cancelled | Series.CancelEvents | the Event in status CANCELLED |

```mermaid
erDiagram
  Series |o--o{ Event : "groups"
  Venue ||--o{ Event : "hosts"
  Event ||--o| EventDraft : "is prepared as"
  Event ||--o| Concert : "is extended by"
  Event ||--o{ TicketStock : "is stocked with"
  Event ||--o{ Ticket : "admits with"
  Event ||--o{ TicketJourney : "is tracked by"
```

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> PUBLISHED
  PUBLISHED --> CANCELLED
  DRAFT --> [*] : discarded, not in the catalog
  CANCELLED --> [*]
```

## Requirements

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

### Requirement: Series-level data is not on the event

An Event SHALL carry no title, type or source page; those belong to its Series and are shared by every Event of that Series.

#### Scenario: Tour stops share one title
- **WHEN** three Events belong to the same TOUR Series
- **THEN** all three have the Series' title and none has a title of its own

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

### Requirement: Per-account limit

An Event's per-account limit SHALL be 1 to 10, because one AdmissionCode presents at most 10 tickets and a companion group enters together with one code. An Event created without a per-account limit SHALL have a limit of 4. The limit counts every TicketSale, every SeatType and the official resale of the Event.

#### Scenario: No limit given
- **WHEN** an Event is created without a per-account limit
- **THEN** its per-account limit is 4

#### Scenario: Limit larger than one admission code
- **WHEN** an Event's per-account limit is 11
- **THEN** the Event is invalid

#### Scenario: Limit of zero
- **WHEN** an Event's per-account limit is 0
- **THEN** the Event is invalid

### Requirement: An account's application fits the event

An application by an account for a ticket count of one SeatType SHALL fit the Event when the tickets the account holds for the Event plus the ticket count are at most the per-account limit, and every ticket the account holds for the Event is of that SeatType. An account that holds no ticket for the Event may apply for any SeatType.

#### Scenario: Presale winner in a general sale
- **WHEN** the per-account limit is 4, the account holds 4 S席 tickets for the event and applies for 1 more S席
- **THEN** the application does not fit

#### Scenario: Topping up
- **WHEN** the per-account limit is 4, the account holds 2 S席 tickets for the event and applies for 2 S席
- **THEN** the application fits

#### Scenario: Another seat type
- **WHEN** the account holds 2 S席 tickets for the event and applies for 1 A席
- **THEN** the application does not fit

#### Scenario: First application
- **WHEN** the account holds no ticket for the event and applies for 2 A席
- **THEN** the application fits

### Requirement: Start and open times are times of day at the Venue

An Event's start time and open time SHALL each be a time of day on its local date, read in the time zone of its Venue. Both times fall on the local date, so an Event cannot state that it starts on the day after its doors open; Series.Create and Series.Update reject an open time after the start time.

#### Scenario: Show in Seoul
- **WHEN** an Event at a Venue in Asia/Seoul is on 2027-03-14 and starts at 18:30
- **THEN** its start is the instant 2027-03-14 09:30 UTC, which is 18:30 in Japan time

### Requirement: The start instant follows the Venue's time zone

The instant of the start SHALL be computed from the local date, the start time and the Venue's time zone whenever a rule needs one, so a change of the zone's rules before the event moves the instant and keeps the announced wall-clock time.

#### Scenario: Show in London
- **WHEN** an Event at a Venue in Europe/London is on 2026-11-10 and starts at 19:30
- **THEN** its start is the instant 2026-11-10 19:30 UTC, which is 04:30 on 11 November in Japan time

### Requirement: A skipped or repeated wall-clock time

A start or open time that does not exist on the local date in the Venue's time zone, because the clocks skip it when daylight saving time starts, SHALL be invalid. A start time that occurs twice on the local date, because the clocks repeat it when daylight saving time ends, SHALL stand for the earlier of the two instants.

#### Scenario: Start in the spring-forward gap
- **WHEN** an Event at a Venue in America/New_York is on 2027-03-14 and starts at 02:30, which the clocks skip that night
- **THEN** the Event is invalid

#### Scenario: Start in the repeated hour
- **WHEN** an Event at a Venue in America/New_York is on 2026-11-01 and starts at 01:30, which occurs twice that night
- **THEN** its start is the instant 2026-11-01 05:30 UTC, the first 01:30

### Requirement: Listed under a name

An Event SHALL be listed under a venue name when its listed venue name or one of its other listed venue names is the same listed venue as that name (see Venue, "Same listed venue"). An Event with neither SHALL be listed under no name.

#### Scenario: Listed venue name

- **WHEN** an Event's listed venue name is "Zepp Haneda(TOKYO)"
- **THEN** it is listed under "ZEPP HANEDA (TOKYO)"

#### Scenario: Other listed venue name

- **WHEN** an Event's listed venue name is "京セラドーム大阪" and its other listed venue names hold "Kyocera Dome Osaka"
- **THEN** it is listed under "Kyocera Dome Osaka"

#### Scenario: Name of another venue

- **WHEN** an Event's listed venue name is "京セラドーム大阪" and it has no other listed venue names
- **THEN** it is not listed under "Kyocera Dome Osaka"

### Requirement: Cancellable until 24 hours after its start

An Event's cancellation limit SHALL be its current start time plus 24 hours; an Event with no start time has none. An Event SHALL be cancellable at an instant when it is PUBLISHED and the instant is before its cancellation limit, or it has none. A concert stopped midway can still be cancelled the next morning; from 24 hours after its start it is a concert that took place and SHALL NOT become CANCELLED.

#### Scenario: Stopped midway, recorded the next morning
- **WHEN** a PUBLISHED Event that started at 18:00 on 2026-12-05 is checked at 09:00 on 2026-12-06
- **THEN** it is cancellable

#### Scenario: 24 hours after the start
- **WHEN** the same Event is checked at 18:00 on 2026-12-06
- **THEN** it is not cancellable

#### Scenario: Start time not known
- **WHEN** a PUBLISHED Event with no start time is checked
- **THEN** it is cancellable

#### Scenario: Draft
- **WHEN** a DRAFT Event is checked before its date
- **THEN** it is not cancellable

### Requirement: Mergeable into another event

An Event (the source) SHALL be mergeable into another Event (the target) only when every check of "A merge needs two different Events on one date" and of "The source's state allows the merge" holds; the checks are made in the order of their numbers, and the first that fails decides the refusal.

Apart from these, Venues and start times play no part: one concert may be listed at two Venues, and an Event without a start time is mergeable into one with a start time.

#### Scenario: Same venue and date

- **WHEN** a discovered Event without a start time and a discovered Event starting at 18:00 are at the same Venue on 2026-12-19, and the source is not the last Event of a Series with a TicketSale
- **THEN** the source is mergeable into the target

#### Scenario: Different venue

- **WHEN** a discovered Event listed at "日本ガイシホール" and one listed at "クロコくんホール" are on the same date at two Venues
- **THEN** the source is mergeable into the target

### Requirement: A merge needs two different Events on one date

An Event (the source) SHALL be mergeable into another Event (the target) only when both of these hold; they are checked first, in this order, and the first that fails decides the refusal:

1. The two are different Events; otherwise the merge is refused with InvalidArgument.
2. The two have the same local date; otherwise the merge is refused with InvalidArgument.

#### Scenario: Same event

- **WHEN** the source and the target are the same Event
- **THEN** the merge is refused with InvalidArgument

#### Scenario: Different date

- **WHEN** the source is on 2026-12-19 and the target on 2026-12-20 at the same Venue
- **THEN** the merge is refused with InvalidArgument

### Requirement: The source's state allows the merge

After checks 1 and 2, the source MUST pass these to merge into the target, in this order; the first that fails decides the refusal:

3. The source is neither PUBLISHED nor CANCELLED; otherwise the merge is refused with FailedPrecondition.
4. "A source with an EventDraft needs an unprepared target" holds; otherwise the merge is refused with FailedPrecondition.
5. "The last Event of a Series with a TicketSale needs a fitting target" holds; otherwise the merge is refused with FailedPrecondition.

#### Scenario: First-party event

- **WHEN** the source is a PUBLISHED or CANCELLED Event of a first-party Series
- **THEN** the merge is refused with FailedPrecondition

#### Scenario: Last event of a series with a ticket sale

- **WHEN** the source is the last Event of its Series, that Series has a TicketSale, and the target is a discovered Event
- **THEN** the merge is refused with FailedPrecondition

### Requirement: Venue names a merge adds

When a source Event is merged into a target Event, the names added to the target's other listed venue names SHALL be the source's listed venue name, when it has one, followed by the source's other listed venue names, in that order, each added only when the target, together with the names already added, is not yet listed under it (see "Listed under a name"). The target's existing other listed venue names SHALL keep their order, and the added names SHALL follow them.

#### Scenario: Name the target lacks

- **WHEN** the target's listed venue name is "京セラドーム大阪" with no other listed venue names, and the source's listed venue name is "Kyocera Dome Osaka"
- **THEN** the target's other listed venue names become "Kyocera Dome Osaka"

#### Scenario: Name the target is already listed under

- **WHEN** the target's listed venue name is "Zepp Haneda(TOKYO)" and the source's listed venue name is "ZEPP HANEDA (TOKYO)"
- **THEN** no name is added to the target

#### Scenario: One venue name twice in the source

- **WHEN** the target has no name of the source's venue, and the source's listed venue name is "Kyocera Dome Osaka" and its other listed venue names hold "KYOCERA DOME OSAKA"
- **THEN** only "Kyocera Dome Osaka" is added to the target

#### Scenario: Source without names

- **WHEN** the source has no listed venue name and no other listed venue names
- **THEN** the target's other listed venue names are unchanged

### Requirement: Upcoming at an instant

An Event SHALL be upcoming at an instant when its local date is not before the current date at its Venue at that instant (Venue, "Current date at a venue"), so the whole day of the Event counts as upcoming in the Venue's own time zone, whatever the date is elsewhere.

#### Scenario: Event today

- **WHEN** an Event at a Venue in Asia/Tokyo is on 2026-11-11 and the instant is 2026-11-11 14:59 UTC, 23:59 in Tokyo
- **THEN** the Event is upcoming

#### Scenario: Yesterday's event early in the morning

- **WHEN** an Event at a Venue in Asia/Tokyo is on 2026-11-10 and the instant is 2026-11-10 23:30 UTC, 2026-11-11 08:30 in Tokyo
- **THEN** the Event is not upcoming

#### Scenario: Today's event in another time zone

- **WHEN** an Event at a Venue in America/New_York is on 2026-11-10 and the instant is 2026-11-10 23:30 UTC, still 2026-11-10 in New York
- **THEN** the Event is upcoming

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
