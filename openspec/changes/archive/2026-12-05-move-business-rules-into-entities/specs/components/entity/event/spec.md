## ADDED Requirements

### Requirement: Mergeable into another event

An Event (the source) SHALL be mergeable into another Event (the target), given whether the source is the last Event of its Series and that Series has a TicketSale, only when every one of these holds; they are checked in this order, and the first that fails decides the refusal:

1. The two are different Events; otherwise the merge is refused with InvalidArgument.
2. The two have the same Venue and the same local date; otherwise the merge is refused with InvalidArgument.
3. Neither has a publish state, so neither is an Event of a first-party Series; otherwise the merge is refused with FailedPrecondition.
4. The source is not the last Event of a Series that has a TicketSale, whose sales would otherwise be left on a Series without Events; otherwise the merge is refused with FailedPrecondition.

Start times play no part: an Event without a start time is mergeable into one with a start time at the same Venue and date.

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

- **WHEN** the source and the target are on the same date at different Venues
- **THEN** the merge is refused with InvalidArgument

#### Scenario: First-party event

- **WHEN** the target is a CANCELLED Event of a first-party Series at the source's Venue and date
- **THEN** the merge is refused with FailedPrecondition

#### Scenario: Last event of a series with a ticket sale

- **WHEN** the source is the last Event of its Series and that Series has a TicketSale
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
