## MODIFIED Requirements

### Requirement: Venue resolution

For any other event that has an admin area and a time zone, CreateFromDiscovered SHALL use the Venue with the listed venue name and admin area (Venue.GetByListedName) when it has a place id. Otherwise it SHALL look up places (Venue.SearchPlace), at most once per name and admin area within the batch, and choose one (Venue.SelectPlace). With a place chosen, it SHALL use, in this order: the Venue holding the place id (Venue.GetByPlaceID); the Venue with the listed venue name, giving it the place id (Venue.BackfillPlaceID); a new Venue (Venue.Create) named by the listed venue name, with the place id, the place's coordinates with the time they were read, the listed venue name, and the discovered admin area and time zone. The place's canonical name SHALL be used only to choose the place and SHALL NOT be stored. Any lookup failure other than no match SHALL fail the whole batch.

#### Scenario: Known place
- **WHEN** no Venue has the listed venue name, the place is found and a Venue holds its place id
- **THEN** that Venue is used and no Venue is created

#### Scenario: Place id differs from the stored venue
- **WHEN** the chosen place has the listed venue name, its id matches no Venue, and a Venue holds the listed venue name and admin area without a place id
- **THEN** that Venue is used and takes the place id

#### Scenario: New venue takes the listed name
- **WHEN** an event lists "Zepp Haneda(TOKYO)" in JP-13 with time zone Asia/Tokyo, the chosen place is named "Zepp Haneda (TOKYO)" and no Venue holds it
- **THEN** a Venue named "Zepp Haneda(TOKYO)" is created with the place id, the place's coordinates and their fetch time, JP-13 and Asia/Tokyo

#### Scenario: New overseas venue
- **WHEN** an event in Bordeaux comes with the admin area FR-NAQ and the time zone Europe/Paris, and no Venue holds the place found for it
- **THEN** a Venue is created with the admin area FR-NAQ and the time zone Europe/Paris

#### Scenario: Catalog unavailable
- **WHEN** the venue lookup fails with Unavailable
- **THEN** CreateFromDiscovered fails and the discovery is processed again later

#### Scenario: Name already stored
- **WHEN** an event lists "The Eastern" in US-GA and the Venue with that name and admin area has a place id
- **THEN** that Venue is used, no place is searched, and the Venue keeps its place id

#### Scenario: Name of a merged Venue
- **WHEN** an event lists "Terminal 5" in US-NY and the Venue with a place id that has "Terminal 5" among its other listed venue names is in US-NY
- **THEN** that Venue is used and no Venue is created

### Requirement: Admins are told of places that may be wrong

When a batch gave a new Venue (Venue.Create) a place that does not have the listed name (Venue.SelectPlace), CreateFromDiscovered SHALL tell the admins within 10 minutes after the batch, whether it completed or failed: once for the batch, with the number of such Venues and as many of their listed venue names as fit whole in 1,000 characters. The log SHALL hold each one's listed venue name, admin area and place id. The batch itself SHALL NOT change.

#### Scenario: Tour with places picked by relevance
- **WHEN** a batch creates 17 Venues and 16 of their places do not have the listed name
- **THEN** the admins are told once that there are 16, with their listed venue names as far as they fit in 1,000 characters, the log holds all 16 with admin area and place id, and the events are published

#### Scenario: Stored Venue given a place picked by relevance
- **WHEN** a batch finds a stored Venue without a place id by its listed venue name and the search picks a place that does not have the listed name
- **THEN** the Venue takes no place, its event is staged, and the admins are not told of a place

#### Scenario: Every place has the listed name
- **WHEN** every place a batch gives a Venue has the listed name
- **THEN** the admins are not told anything

#### Scenario: Venue already held the place
- **WHEN** the place picked for an event does not have the listed name and a Venue already holds it
- **THEN** the event uses that Venue and the admins are not told anything

#### Scenario: Batch fails after a Venue was created
- **WHEN** a batch creates a Venue with a place that does not have the listed name and then fails, and the Venue stays stored
- **THEN** the admins are told about that Venue

### Requirement: What a staged event carries

A ConcertCandidate staged by CreateFromDiscovered SHALL carry the event's listed venue name, its admin area and time zone when discovery found them, its start and open times as times of day at the venue as the source stated them, and the resolved place id: the chosen place's, or that of the Venue found by its name. It SHALL NOT carry a venue name or coordinates read from the map catalog.

#### Scenario: Staged collision with a resolved place
- **WHEN** an event in JP-13 with time zone Asia/Tokyo, starting at 18:00, collides after its venue was resolved to place P named "Zepp Haneda (TOKYO)" by the map catalog
- **THEN** the ConcertCandidate carries the listed venue name, JP-13, Asia/Tokyo, the start time 18:00 and the resolved place id P, and no name or coordinates from the map catalog

#### Scenario: Staged at a Venue found by its name
- **WHEN** an event collides at a Venue that was found by its listed venue name and holds place id P
- **THEN** the ConcertCandidate carries the resolved place id P, and a later discovery of the event refreshes it instead of storing a second one

### Requirement: Collision is staged, anything else is published

For a resolved event not settled above, CreateFromDiscovered SHALL look up the Events at its Venue and date (Concert.FindEventsByVenueAndDate), all of them other Artists' Events at this point:

- when one of them has no publish state, has the same known start time and is listed under the event's listed venue name, the event SHALL be published: Concert.Create stores it in that Event's slot, which adds the Artist to its performers;
- otherwise the event collides when an Event there has the same start time, when either of the two has no start time, or when "A second concert of the day needs evidence" stages it, and a colliding event SHALL be staged (ConcertCandidate.Upsert) and not published; it carries the resolved place id when its venue was resolved, and none when it reused the Artist's existing Event's Venue;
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

## ADDED Requirements

### Requirement: A stored Venue without a place takes only a place with its listed name

When the Venue with the event's listed venue name and admin area has no place id, and the chosen place does not have the listed name (Venue.SelectPlace), CreateFromDiscovered SHALL treat the event's venue as unresolved (see "Unresolved venue is staged") and SHALL leave the Venue without a place.

#### Scenario: Removed place does not come back
- **WHEN** the Venue "REDSUN" in JP-38 has no place id because its place was removed as wrong, and the search for an event listed there picks a place with another name
- **THEN** the event is staged without a resolved place id and the Venue still has no place id

#### Scenario: Place with the listed name is taken
- **WHEN** the Venue "Portbase" in JP-23 has no place id and the search picks a place named "PORTBASE" that no Venue holds
- **THEN** the Venue takes that place id and the event is at that Venue
