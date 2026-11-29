# Create From Discovered

## Purpose

CreateFromDiscovered takes one Artist's batch of newly discovered series, started by ConcertUseCase.SearchNewConcerts once per search. For each event it decides, against what the catalog already holds, whether it is already stored (nothing is done), is another Artist's performance of the same show (the Artist joins that Event), merges or fills an announced start time onto the Artist's own Event, is staged for admin review (its venue is unresolved, or its slot collides with an Event in the catalog or the Artist's own Event at another venue), or is published under its Series through Concert.Create, which tells the Artist's followers. A series joins the Series of the Artist's own show, or the Artist's upcoming tour of the same title, before a new Series is made. One batch is processed at a time.

```mermaid
sequenceDiagram
autonumber
participant UC as ConcertCreationUseCase.CreateFromDiscovered
participant Concert
participant Series
participant Venue
participant ConcertCandidate
Note over UC: started by ConcertUseCase.SearchNewConcerts once per search, on the discovery queue one batch at a time, run again on failure
loop each series with a title and events
  UC->>Concert: FindEventsByArtistAndDate
  loop each event with a listed venue name
    alt the Artist has an Event on its date listed under the name
      Note over UC: resolved at that Event's Venue
    else the event has no admin area or no time zone
      Note over UC: unresolved, staged below without a venue lookup
    else otherwise
      UC->>Venue: SearchPlace "once per name and admin area"
      UC->>Venue: SelectPlace "among places in the area, the one named like the listed venue, else the most relevant"
      alt no place chosen
        Note over UC: unresolved, staged below without a resolved place id
      else place found
        UC->>Venue: GetByPlaceID
        opt not found by place id
          UC->>Venue: GetByListedName
          alt found without a place id
            UC->>Venue: BackfillPlaceID
          else not found
            UC->>Venue: Create
          end
        end
      end
    end
  end
  alt the Artist performs alone at a discovered Event of the series' show
    Note over UC: that Event's Series
  else the series is a tour
    UC->>Series: ListUpcomingToursByArtist
    opt none of the same title
      UC->>Series: Create
    end
  else otherwise
    UC->>Series: Create
  end
  loop each event
    alt the venue is unresolved
      UC->>ConcertCandidate: Upsert
    else resolved
    UC->>Concert: FindEventsByVenueAndDate
    alt the Artist's Event is already stored under the name
      Note over UC: nothing stored
    else the Artist has an Event at another venue at the same time
      UC->>ConcertCandidate: Upsert
    else the event brings a start time and the Artist's Event has none
      alt another Event holds that start time
        alt listed under the same name, neither an Organizer's
          UC->>Concert: Merge
        else otherwise
          UC->>ConcertCandidate: Upsert
        end
      else
        UC->>Concert: FillEventStartTimes
      end
    else another Artist's Event with the same start time and name
      Note over UC: to be published, the Artist joins its performers
    else collides
      UC->>ConcertCandidate: Upsert
    else otherwise
      Note over UC: to be published
    end
    end
  end
  opt the series publishes any event
    UC->>Concert: Create "all of the series' events at once"
  end
end
Note over UC: sends one concert ingest completed signal
```

## Requirements

### Requirement: Unusable input is skipped

CreateFromDiscovered SHALL skip a series with no title or no events, and an event whose listed venue name is blank after normalization, and continue with the rest. It SHALL normalize every listed venue name before using or storing it.

#### Scenario: Untitled series
- **WHEN** a discovered series has an empty title
- **THEN** none of its events is published or staged and the other series are processed

#### Scenario: Venue to be announced
- **WHEN** an event's listed venue name is blank
- **THEN** that event is skipped

#### Scenario: Prefixed venue name stored normalized
- **WHEN** an event lists "大阪・フェスティバルホール"
- **THEN** whatever is stored for it lists "フェスティバルホール"

### Requirement: One Series per discovered series

For each discovered series, CreateFromDiscovered SHALL look up the Artist's Events on the series' dates (Concert.FindEventsByArtistAndDate) and decide the Venue of each of its events (see "Re-discovery of the artist's own event" and "Venue resolution") before choosing the series' Series, in this order:

1. the Series of one of those Events that the Artist performs at alone and that has no publish state, that has the date of one of the series' events, and that either is listed under that event's listed venue name (see Event, "Listed under a name") or is at that event's Venue — the one with the smallest id when several match;
2. for a TOUR series only, the Series with the same tour title (see Series, "Same tour title") among the Artist's upcoming discovered tours at the current time (Series.ListUpcomingToursByArtist) — the one with the smallest id when several match;
3. otherwise a new Series created with the discovered title, type and source page (Series.Create) before any of its events is stored or staged.

A SINGLE series SHALL never join a Series by its title. The Series type SHALL come from the discovery, never from the number of events.

#### Scenario: Re-discovered tour joins its series
- **WHEN** a tour is discovered again and one of its dates matches an Event of the Artist at the same venue
- **THEN** all its events go under that Event's Series and no Series is created

#### Scenario: New tour
- **WHEN** none of a tour's events matches an Event of the Artist and the Artist has no upcoming discovered tour of the same title
- **THEN** one TOUR Series is created and all its events go under it

#### Scenario: Same-day show at another venue does not join
- **WHEN** the Artist has an Event on one of the tour's dates at a different venue
- **THEN** the tour does not join that Event's Series

#### Scenario: Same venue under another name joins
- **WHEN** a tour lists "京セラドーム大阪" on 2026-12-19, it resolves to Venue V, and the Artist's Event at V on 2026-12-19 is listed as "Kyocera Dome Osaka"
- **THEN** the tour's events go under that Event's Series

#### Scenario: Dates announced later join their tour
- **WHEN** a tour titled "2026 LE SSERAFIM TOUR “PUREFLOW”" brings only dates the Artist has no Event on, and the Artist's discovered TOUR Series "2026 LE SSERAFIM TOUR 'PUREFLOW'" has an Event after the current date
- **THEN** the tour's events go under that Series and no Series is created

#### Scenario: Tour already over is not joined
- **WHEN** the Artist's discovered TOUR Series of the same title has only Events dated before the current date
- **THEN** a new TOUR Series is created

#### Scenario: Shared bill does not pull the tour into another Artist's Series
- **WHEN** the Artist performs together with another Artist at an Event of the other Artist's Series on one of the tour's dates, and at no other Event on its dates
- **THEN** the tour does not join that Series

#### Scenario: Standalone show is not joined by title
- **WHEN** a SINGLE series titled "Live" is discovered and the Artist has an upcoming SINGLE Series titled "Live"
- **THEN** a new SINGLE Series is created

### Requirement: Re-discovery of the artist's own event

When the Artist has an Event on an event's date listed under the event's listed venue name (see Event, "Listed under a name"), CreateFromDiscovered SHALL NOT look up the venue and SHALL use that Event's Venue; otherwise the event's Venue comes from "Venue resolution". Once the Venue is known, CreateFromDiscovered SHALL compare the event with the Artist's Events at that Venue and date, whatever names they are listed under:

- when one of them has the same start time (or both have none) and is listed under the event's name, nothing SHALL be stored;
- when the event has no start time and one of them, listed under the event's name, has one, nothing SHALL be stored, since the event adds nothing;
- when the event has no start time and one of them, not listed under the event's name, has one, the event SHALL be staged (ConcertCandidate.Upsert) and not published;
- when one of them has the same start time (or both have none) and is not listed under the event's name, the event SHALL be staged (ConcertCandidate.Upsert) and not published;
- when the event brings a start time and one of them has none, the check of "Same Artist at another venue at the same time" SHALL come first and stage the event when it applies; otherwise the time SHALL be filled onto that Event (Concert.FillEventStartTimes) and nothing else stored, unless that Event has a publish state (an Organizer's Event is never filled: when no other Event holds that slot, nothing is stored if it is listed under the event's name, and the event is staged otherwise) or another Event holds that slot (see "Start time held by another Event"); one unknown-start Event SHALL be filled, or, for an Organizer's, matched, by at most one event of the batch (the batch's other series included), and the same start time listed again by another series of the batch SHALL be handled as the event that took it: nothing is stored when that Event is listed under the event's name, and the event is staged otherwise;
- otherwise the event SHALL go on to "Same Artist at another venue at the same time" and then to the collision check.

#### Scenario: Exact re-discovery
- **WHEN** the event matches the Artist's Event at the same venue, date and start time
- **THEN** nothing is stored and no venue is looked up

#### Scenario: Start time announced
- **WHEN** the Artist's Event at that venue and date has no start time and the event starts at 18:00
- **THEN** the Event now starts at 18:00 and no new Event is stored

#### Scenario: Two new start times for one unknown-start event
- **WHEN** the Artist's Event has no start time and the batch brings 13:00 and 18:00 at that venue and date
- **THEN** the Event is filled with 13:00 and 18:00 is handled as a new event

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

### Requirement: Venue resolution

For any other event that has an admin area and a time zone, CreateFromDiscovered SHALL look up the places for the venue's listed name and admin area (Venue.SearchPlace), at most once per name and admin area within the batch, and choose one with Venue.SelectPlace, which counts only the places that can be inside the event's admin area and picks the first whose canonical name is the same listed venue as the listed name, otherwise the most relevant. When a place is chosen, the Venue SHALL be found or created in this order: by place id (Venue.GetByPlaceID); by listed venue name and admin area (Venue.GetByListedName), giving that Venue the place id when it has none (Venue.BackfillPlaceID); otherwise created (Venue.Create) named by the listed venue name, with the place id, the place's coordinates with the time they were read, the listed venue name, the discovered admin area and the discovered time zone. The place's canonical name SHALL be used only to choose the place and SHALL NOT be stored. Any lookup failure other than no match SHALL fail the whole batch.

#### Scenario: Known place
- **WHEN** the place is found and a Venue holds its place id
- **THEN** that Venue is used and no Venue is created

#### Scenario: Place id differs from the stored venue
- **WHEN** the place's id matches no Venue but a Venue holds the listed venue name and admin area without a place id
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

### Requirement: Unresolved venue is staged

When the event has no admin area or no time zone, CreateFromDiscovered SHALL stage it (ConcertCandidate.Upsert) without looking up the venue. When the venue lookup chooses no place (the search finds none, or none inside the event's admin area, see Venue.SelectPlace), it SHALL stage the event without a resolved place id. In both cases it SHALL NOT create a Venue and SHALL NOT publish the event.

#### Scenario: Venue not found
- **WHEN** no place is chosen
- **THEN** a ConcertCandidate without a resolved place id is stored and nothing is published

#### Scenario: Only places elsewhere
- **WHEN** an event's admin area is US-CA and every place found for its venue lies in another country or admin area
- **THEN** a ConcertCandidate without a resolved place id is stored, no Venue is created and nothing is published

#### Scenario: Area unknown
- **WHEN** an event comes without an admin area
- **THEN** the venue is not looked up, a ConcertCandidate without an admin area and without a resolved place id is stored, and nothing is published

#### Scenario: Time zone unknown
- **WHEN** an event comes with the admin area US-TX and no time zone
- **THEN** the venue is not looked up, a ConcertCandidate with US-TX, without a time zone and without a resolved place id is stored, and nothing is published

### Requirement: Collision is staged, anything else is published

For a resolved event that the requirements above did not settle, CreateFromDiscovered SHALL look up the Events at its Venue and date (Concert.FindEventsByVenueAndDate), all of them other Artists' Events at this point:

- when one of them has no publish state, has the same known start time and is listed under the event's listed venue name, the event SHALL be published: Concert.Create stores it in that Event's slot, which adds the Artist to its performers;
- otherwise the event collides when an Event there has the same start time (or both have none), or when the event has no start time and an Event there has one, and a colliding event SHALL be staged (ConcertCandidate.Upsert) and not published; it carries the resolved place id when its venue was looked up, and none when it reused the Artist's existing Event's Venue;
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
- **THEN** a new Event starting at 18:00 is published

#### Scenario: Start time beside a start-less event of the batch
- **WHEN** one series lists the Artist at Venue V on 2026-12-31 without a start time and then at 18:00, and no Event is stored there
- **THEN** the event without a start time is published and the one at 18:00 is staged

#### Scenario: Genuinely new
- **WHEN** no Event is at the resolved Venue and date
- **THEN** the event is published under the series' Series

### Requirement: Each batch reports what it did

At the end of a batch, whether it completed or failed, CreateFromDiscovered SHALL send one "concert ingest completed" signal for product analytics, under the trace of the discovery it handles, carrying the Artist, whether the batch completed or failed, and the numbers of events it published, staged for review, filled in on an existing Event and kept as conflicts. A failed batch reports what it had done before failing; each redelivery of a failed batch is a batch of its own. A failure to send it SHALL NOT change the batch.

#### Scenario: Mixed batch
- **WHEN** a batch publishes 3 events and stages 1 for review
- **THEN** one signal is sent with 3 published and 1 staged, in the same trace as the search that found them

#### Scenario: Batch fails part way
- **WHEN** a batch publishes 2 events and then fails on the next series
- **THEN** one signal is sent stating the batch failed, with 2 published, and the batch still fails

### Requirement: Runs when a search starts it

CreateFromDiscovered SHALL run when ConcertUseCase.SearchNewConcerts starts it for an Artist's search, with that Artist and the DiscoveredSeries the search kept. It SHALL be named after the Artist and the search time of the Artist's ConcertSearch, so one search starts it once. When it fails, the same DiscoveredSeries SHALL be processed again; every step SHALL be safe to repeat.

#### Scenario: Search keeps new concerts
- **WHEN** SearchNewConcerts keeps a tour and a standalone show for an Artist
- **THEN** CreateFromDiscovered runs once for that Artist with both series

#### Scenario: Processed again after a failure
- **WHEN** a batch that was already fully processed is processed again
- **THEN** no Event, Series or ConcertCandidate is added a second time

### Requirement: The published events of a series are created together

For each series, CreateFromDiscovered SHALL publish every event it decides to publish in one Concert.Create call with the Artist as performer, after deciding for each event of the series whether to publish, stage, fill, merge or skip it. Each Concert in the call is under the series' Series, except one stored in another Artist's Event slot (see "Collision is staged, anything else is published"), which is under that Event's Series. Concert.Create then tells the Artist's followers about them once per Series. A series that publishes nothing SHALL NOT call Concert.Create. When Concert.Create fails, the batch SHALL fail.

#### Scenario: Three-stop tour
- **WHEN** three events of a tour are to be published
- **THEN** Concert.Create is called once with the three events

#### Scenario: Everything staged
- **WHEN** every event of a series is staged
- **THEN** Concert.Create is not called for that series

#### Scenario: Concerts cannot be created
- **WHEN** Concert.Create fails with Unavailable for a series
- **THEN** CreateFromDiscovered fails and the batch is processed again later

#### Scenario: New date and a shared bill in one series
- **WHEN** a tour brings one new date and one date at another Artist's Event slot under the same listed venue name and start time
- **THEN** Concert.Create is called once with both Concerts, the second under the other Artist's Event's Series

### Requirement: What a staged event carries

A ConcertCandidate staged by CreateFromDiscovered SHALL carry the event's listed venue name, its admin area and time zone when discovery found them, its start and open times as times of day at the venue as the source stated them, and the resolved place id when a place was chosen. It SHALL NOT carry a venue name or coordinates read from the map catalog.

#### Scenario: Staged collision with a resolved place
- **WHEN** an event in JP-13 with time zone Asia/Tokyo, starting at 18:00, collides after its venue was resolved to place P named "Zepp Haneda (TOKYO)" by the map catalog
- **THEN** the ConcertCandidate carries the listed venue name, JP-13, Asia/Tokyo, the start time 18:00 and the resolved place id P, and no name or coordinates from the map catalog

### Requirement: One batch at a time

CreateFromDiscovered SHALL process one batch at a time across all Artists: a batch handed over while another is being processed SHALL wait until that one has ended, and then be processed. Two batches therefore never decide or store events at the same time. A batch an admin runs again (resume or fork) SHALL wait in the same way.

#### Scenario: Two Artists of one concert found together
- **WHEN** the batches of Artist A and Artist B, who both play Venue V on 2026-12-22 at 18:00, are handed over at the same time
- **THEN** B's batch is processed after A's has ended, finds A's Event and adds B as its performer

#### Scenario: Run again by an admin
- **WHEN** an admin resumes or forks a batch whose run ended while another batch is being processed
- **THEN** the batch waits until that one has ended

### Requirement: Same Artist at another venue at the same time

When the event brings a start time and the Artist has an Event on its date with the same start time at another Venue, an Event already stored, one this series publishes, or one it has filled or merged into earlier in the batch, CreateFromDiscovered SHALL stage the event (ConcertCandidate.Upsert) and not publish it, since one Artist cannot play two venues at once.

#### Scenario: Renamed hall
- **WHEN** the Artist's Event on 2027-08-28 at 18:00 is at the Venue listed "日本ガイシホール", and the event lists "クロコくんホール (旧 日本ガイシホール)" at 18:00 and resolves to another Venue
- **THEN** the event is staged and nothing is published

#### Scenario: Two shows of one day at two venues
- **WHEN** the Artist's Event on 2026-12-06 starts at 13:00 at one Venue and the event starts at 19:00 at another
- **THEN** the event is not staged for this reason

### Requirement: Start time held by another Event

When the start time to fill onto the Artist's Event is already held by another Event at that Venue and date (an Event of another Artist), CreateFromDiscovered SHALL treat the two as one concert:

- when that other Event is listed under the event's listed venue name and neither Event has a publish state, it SHALL merge the Artist's Event into it (Concert.Merge), which tells nobody again, and store nothing else; when Merge refuses because the Artist's Event is the last of a Series with a TicketSale, the event SHALL be staged instead;
- otherwise it SHALL stage the event (ConcertCandidate.Upsert) and not publish it.

When filling fails with AlreadyExists because another Event took the slot meanwhile, the event SHALL be staged. Neither case SHALL fail the batch; the batch goes on with its other events. When Merge fails with Unavailable (another change is writing the Series), CreateFromDiscovered SHALL fail, and the batch is processed again later.

#### Scenario: Co-headliner's time already known
- **WHEN** Artist A's Event at Venue V on 2026-12-31 has no start time, Artist B's Event at V on 2026-12-31 starts at 18:00 under the same listed venue name, and A's event brings 18:00
- **THEN** A performs at B's 18:00 Event, A's Event without a start time is gone, A's followers are not told again, and the batch's other events are processed

#### Scenario: Tour with a ticket sale is not merged away
- **WHEN** the same holds but A's Event without a start time is the only Event of a Series with a discovered TicketSale
- **THEN** A's event is staged, and A's Event and its Series' TicketSale are unchanged

#### Scenario: Held under another name
- **WHEN** the same holds but B's Event is listed under another venue name
- **THEN** A's event is staged and A's Event without a start time is unchanged

#### Scenario: Held by an Organizer's event
- **WHEN** the slot is held by an Organizer's Event listed under the event's name
- **THEN** the event is staged and both Events are unchanged

#### Scenario: Series being written during a merge
- **WHEN** Merge fails with Unavailable
- **THEN** CreateFromDiscovered fails, nothing is staged for that event, and the batch is processed again later

#### Scenario: Slot taken meanwhile
- **WHEN** filling fails with AlreadyExists
- **THEN** the event is staged and the batch does not fail
