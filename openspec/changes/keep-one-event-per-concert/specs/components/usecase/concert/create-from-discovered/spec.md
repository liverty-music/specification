## ADDED Requirements

### Requirement: A second concert of the day needs evidence

An event found on a date where another Event is at its Venue, or where its Artist already performs at any Venue, SHALL be published as a further Event only when the same search listed that other Event too, both have a start time and the two start times differ, because an Artist plays only once at a time. Otherwise the event SHALL be staged (ConcertCandidate.Upsert) and not published, because it is more often the same concert with a corrected start time or hall than a second one.

#### Scenario: Matinee and evening listed together

- **WHEN** the Artist's Event at Venue V starts at 13:00 and one search lists the Artist at V on that date at 13:00 and at 18:00
- **THEN** the 18:00 event is published

#### Scenario: Start time changed

- **WHEN** the Artist's Event at Venue V starts at 17:00 and a later search lists only 19:00 at V on that date
- **THEN** the event is staged and nothing is published

#### Scenario: Renamed hall without a start time

- **WHEN** the Artist's Event on 2027-04-21 is at the Venue listed "日本ガイシホール" at 18:30, and a search lists only "クロコくんホール", which resolves to another Venue, without a start time
- **THEN** the event is staged and nothing is published

#### Scenario: Two halls on one day listed together

- **WHEN** one search lists the Artist on 2026-12-06 at 13:00 at one Venue and at 19:00 at another, and the first is already stored
- **THEN** the 19:00 event is published

#### Scenario: Same time at two halls listed together

- **WHEN** one search lists the Artist on 2026-12-06 at 19:00 at two Venues
- **THEN** one is published and the other is staged

### Requirement: What counts as the other Event of the day

For "A second concert of the day needs evidence", a search SHALL count as listing another Event when one of the batch's events for the Artist on that date has that Event's start time under a name that Event is listed under. An Event already stored, one this series publishes, and one filled or merged into earlier in the batch all count as other Events. That requirement applies to an event the other requirements have not settled as the same concert.

#### Scenario: Another Artist's show at another time

- **WHEN** another Artist's Event at Venue V starts at 13:00 and the event starts at 18:00 at V on that date
- **THEN** the event is staged

### Requirement: An event an Organizer prepares is found, not duplicated

When an event is the same concert as an Event that is not in the catalog, CreateFromDiscovered SHALL store it in that Event (Concert.Create naming the Event), which brings the Event into the catalog with what discovery found and tells the Artist's followers. The same SHALL be done for an Event in the catalog at which only the EventDraft names the Artist. An Event whose own start time is unknown SHALL be filled with a start time equal to its EventDraft's.

#### Scenario: Only the Organizer knows the start time

- **WHEN** the EventDraft starts at 18:00 and names the Artist, and the Artist's event is found without a start time
- **THEN** fans see the Concert without a start time

#### Scenario: Start time only the Organizer knew is announced

- **WHEN** a discovered Event of the Artist has no start time, its EventDraft starts at 18:00, and the Artist's event is found at 18:00
- **THEN** fans see the Event start at 18:00 and nothing else is stored

### Requirement: An event is the same concert as a prepared Event

An event SHALL be compared with the Event's own start time and its EventDraft's; the Event's start time is unknown only when it has neither. It SHALL be the same concert as a prepared Event when the Artist performs there according to the EventDraft and the start times are equal or either is unknown, or when another Artist does and the start times are equal and known and the listed venue names the same. Any other event beside such an Event SHALL be staged under the rules for any other Event.

#### Scenario: Co-performer's search finds it

- **WHEN** an Organizer prepares an Event at Venue V on 2027-03-01 at 18:00 listed "Zepp Haneda", and the search of another Artist lists "Zepp Haneda" at 18:00 on that date
- **THEN** fans see one Concert there with what discovery found, the Organizer's EventDraft is unchanged, and no second Event exists

#### Scenario: Different start time

- **WHEN** the EventDraft starts at 18:00 and names the Artist, and only 17:00 is found
- **THEN** the event is staged and fans see nothing yet

### Requirement: A prepared Event takes one start time of a batch

An Event SHALL take one start time of a batch: a further event of the batch that is the same concert as a prepared Event but brings another start time SHALL be staged.

#### Scenario: Two shows beside a prepared event without a start time

- **WHEN** the EventDraft has no start time and names the Artist, and one search lists the Artist there at 13:00 and at 18:00
- **THEN** the 13:00 event is stored in that Event and the 18:00 one is staged

## MODIFIED Requirements

### Requirement: Re-discovery of the artist's own event

When the Artist has an Event on an event's date listed under the event's listed venue name (see Event, "Listed under a name"), CreateFromDiscovered SHALL NOT look up the venue and SHALL use that Event's Venue; otherwise the event's Venue comes from "Venue resolution". It SHALL then compare the event with the Artist's Events at that Venue and date, under whatever name:

- when one of them has the same start time (or both have none) and is listed under the event's name, nothing SHALL be stored, except that an Event in the catalog whose start time only its EventDraft knows SHALL be filled with the found times (Concert.FillEventStartTimes);
- when the event has no start time and one of them, listed under the event's name, has one, nothing SHALL be stored;
- when the event has no start time and one of them, not listed under the event's name, has one, the event SHALL be staged (ConcertCandidate.Upsert) and not published;
- when one of them has the same start time (or both have none) and is not listed under the event's name, the event SHALL be staged (ConcertCandidate.Upsert) and not published;
- when the event brings a start time and one of them has none, the check of "A second concert of the day needs evidence" against the Artist's Events at other Venues SHALL come first and stage the event when it applies; otherwise the time SHALL be filled onto that Event (Concert.FillEventStartTimes) and nothing else stored, unless that Event has a publish state (an Organizer's Event is never filled: nothing is stored if it is listed under the event's name, and the event is staged otherwise); one unknown-start Event SHALL be filled, or, for an Organizer's, matched, by at most one event of the batch (the batch's other series included), and the same start time listed again by another series of the batch SHALL be handled as the event that took it: nothing is stored when that Event is listed under the event's name, and the event is staged otherwise;
- otherwise the event SHALL go on to "A second concert of the day needs evidence" and then to the collision check.

#### Scenario: Exact re-discovery

- **WHEN** the event matches the Artist's Event at the same venue, date and start time
- **THEN** nothing is stored and no venue is looked up

#### Scenario: Start time announced

- **WHEN** the Artist's Event at that venue and date has no start time and the event starts at 18:00
- **THEN** the Event now starts at 18:00 and no new Event is stored

#### Scenario: Two new start times for one unknown-start event

- **WHEN** the Artist's Event has no start time and the batch brings 13:00 and 18:00 at that venue and date
- **THEN** the Event is filled with 13:00, and 18:00 is published because one search listed both

#### Scenario: Start time announced under another name

- **WHEN** the Artist's Event at Venue V on 2026-12-19 is listed as "Kyocera Dome Osaka" without a start time, and the event lists "京セラドーム大阪" at 17:00 and resolves to V
- **THEN** that Event now starts at 17:00 and no new Event is stored

#### Scenario: Organizer's unknown-start event already listed under the name

- **WHEN** the Artist's Organizer's Event at Venue V without a start time is listed under the event's name, and the event starts at 18:00 with no other Event at that time
- **THEN** nothing is stored and the Organizer's Event is unchanged

#### Scenario: Organizer's unknown-start event under another name

- **WHEN** the Artist's Organizer's Event at Venue V without a start time is listed under another name, and the event starts at 18:00 with no other Event at that time
- **THEN** the event is staged and the Organizer's Event is unchanged

#### Scenario: Two start times beside an Organizer's unknown-start event

- **WHEN** the Artist's Organizer's Event at Venue V without a start time is listed under the events' name, and the batch brings 13:00 and 18:00 at that venue and date
- **THEN** nothing is stored for 13:00 and 18:00 is handled as a new event

#### Scenario: Same start time of two series beside an Organizer's unknown-start event

- **WHEN** the Artist's Organizer's Event at Venue V without a start time is listed under "Zepp Haneda", and one series of the batch lists it at 18:00 under that name and another series lists it at 18:00 under "Zepp Haneda(TOKYO)", resolving to V
- **THEN** nothing is stored for the first, and the second is staged and not published

#### Scenario: Two series each bring a start time beside an Organizer's unknown-start event

- **WHEN** the Artist's Organizer's Event at Venue V without a start time is listed under the events' name, and one series of the batch brings 13:00 and another brings 18:00 at that venue and date
- **THEN** nothing is stored for 13:00 and 18:00 is handled as a new event

#### Scenario: Same show under another name

- **WHEN** the Artist's Event at Venue V on 2026-12-19 is listed as "京セラドーム大阪" at 17:00, and the event lists "Kyocera Dome Osaka" at 17:00 and resolves to V
- **THEN** the event is staged and nothing is published

#### Scenario: Start time unknown in a later listing

- **WHEN** the Artist's Event at Venue V is listed as "Zepp Haneda(TOKYO)" at 18:00 and the event lists "Zepp Haneda(TOKYO)" without a start time
- **THEN** nothing is stored

#### Scenario: Start time unknown under another name

- **WHEN** the Artist's Event at Venue V is listed as "京セラドーム大阪" at 17:00 and the event lists "Kyocera Dome Osaka" without a start time and resolves to V
- **THEN** the event is staged and nothing is published

#### Scenario: Name kept from an earlier review

- **WHEN** the Artist's Event is listed as "京セラドーム大阪" at 17:00 with "Kyocera Dome Osaka" among its other listed venue names, and the event lists "Kyocera Dome Osaka" at 17:00
- **THEN** nothing is stored and no venue is looked up

### Requirement: Collision is staged, anything else is published

For a resolved event not settled above, CreateFromDiscovered SHALL look up the Events at its Venue and date (Concert.FindEventsByVenueAndDate), all of them other Artists' Events at this point:

- when one of them has no publish state, has the same known start time and is listed under the event's listed venue name, the event SHALL be published: Concert.Create stores it in that Event's slot, which adds the Artist to its performers;
- otherwise the event collides when an Event there has the same start time, when either of the two has no start time, or when "A second concert of the day needs evidence" stages it, and a colliding event SHALL be staged (ConcertCandidate.Upsert) and not published; it carries the resolved place id when its venue was looked up, and none when it reused the Artist's existing Event's Venue;
- any other event SHALL be published under the series' Series with the Artist as performer.

A Concert this series has already decided to publish counts as an Event at its Venue and date for the events decided after it, except that it is not stored and so cannot be filled: an event collides with it, and SHALL be staged whatever the other bullets say, when it has the same start time or when either of the two has no start time. Published events go out together with the series' other published events (see "The published events of a series are created together"). The RejectedConcert SHALL NOT be consulted.

#### Scenario: Same slot as an existing event

- **WHEN** another Artist's Event at the resolved Venue, date and start time exists under another listed venue name
- **THEN** the event is staged with its resolved place id and not published

#### Scenario: Shared bill under the same name

- **WHEN** Artist B's Event at Venue V on 2026-12-22 starts at 18:00 and is listed as "Zepp Haneda(TOKYO)", and Artist A's event lists "Zepp Haneda (TOKYO)" at 18:00 and resolves to V
- **THEN** no Event is added, A and B both perform at that Event, and A's followers are told about it

#### Scenario: Organizer's event at the same slot

- **WHEN** an Organizer's Event at the resolved Venue, date and start time is listed under the event's name
- **THEN** the event is staged and the Organizer's Event is unchanged

#### Scenario: Shared bill without a start time

- **WHEN** another Artist's Event at the resolved Venue and date has no start time and the event has none
- **THEN** the event is staged

#### Scenario: Unknown start next to a known start

- **WHEN** the event has no start time and an Event at that Venue and date starts at 18:00
- **THEN** the event is staged

#### Scenario: Known start next to an unknown-start event

- **WHEN** the event starts at 18:00 and the only Event at that Venue and date is another Artist's, without a start time
- **THEN** the event is staged and nothing is published

#### Scenario: Start time beside a start-less event of the batch

- **WHEN** one series lists the Artist at Venue V on 2026-12-31 without a start time and then at 18:00, and no Event is stored there
- **THEN** the event without a start time is published and the one at 18:00 is staged

#### Scenario: Genuinely new

- **WHEN** no Event is at the resolved Venue and date
- **THEN** the event is published under the series' Series

### Requirement: A start time another Event has is staged

When the start time to fill onto the Artist's Event is one that another Event at that Venue on that date has, CreateFromDiscovered SHALL stage the event (ConcertCandidate.Upsert) and not fill it, so the listing is not lost. This happens only beside an Event whose EventDraft gives it another start time.

#### Scenario: Time of another Artist's show
- **WHEN** the Artist's Event has no start time of its own and an EventDraft at 18:00, another Artist's Event there starts at 13:00, and the Artist is listed there at 13:00
- **THEN** the event is staged and neither Event changes

## REMOVED Requirements

### Requirement: Same Artist at another venue at the same time

**Reason**: It compared equal known start times only, so a renamed or changed hall without a start time was published as a second Event: 7 of them between 2026-12-10 and 2026-12-22.

**Migration**: "A second concert of the day needs evidence" replaces it.

### Requirement: Start time held by another Event

**Reason**: An Event without a start time is never merged into another one any more; see "A start time another Event has is staged".

**Migration**: None: the three such pairs in production are merged by the migration.

### Requirement: A listing without a start time keeps a prepared Event private

When the event has no start time and the Artist already performs at an Event in the catalog at that Venue and date, it SHALL NOT be the same concert as a prepared Event: "Re-discovery of the artist's own event" decides it, so a vague listing never shows fans a concert only an Organizer knows.

#### Scenario: Another spelling of a known show
- **WHEN** fans see the Artist at Venue V at 13:00, an Event only its Organizer knows there names the Artist at 18:00, and a search lists the Artist at V under another spelling without a start time
- **THEN** the event is staged and fans do not see the Organizer's Event
