# Create From Discovered

## Purpose

CreateFromDiscovered takes one Artist's batch of newly discovered series, started by ConcertUseCase.SearchNewConcerts once per search. For each event it decides, against what the catalog and Organizers already hold, whether it is already stored (nothing is done), is a concert an Organizer is preparing (it is stored in that Event), is another Artist's performance of the same show (the Artist joins that Event), fills an announced start time onto the Artist's own Event, is staged for admin review (its venue is unresolved, or it may be another Event of that day listed differently), or is published under its Series through Concert.Create, which tells the Artist's followers. A further concert of a day is published only when the same search listed both. A series joins the Series of the Artist's own show, or the Artist's upcoming tour of the same title, before a new Series is made. A batch that completes records the find, which keeps the Artist from being searched for the discovery window. One batch is processed at a time.

```mermaid
sequenceDiagram
autonumber
participant UC as ConcertCreationUseCase.CreateFromDiscovered
participant Concert
participant Series
participant Venue
participant ConcertCandidate
participant ConcertSearch
Note over UC: started by ConcertUseCase.SearchNewConcerts once per search, on the discovery queue one batch at a time, run again on failure
loop each series with a title and events
  UC->>Concert: FindEventsByArtistAndDate
  loop each event with a listed venue name
    alt the Artist has an Event on its date listed under the name
      Note over UC: resolved at that Event's Venue
    else the event has no admin area or no time zone
      Note over UC: unresolved, staged below without a venue lookup
    else otherwise
      UC->>Venue: GetByListedName
      alt found with a place id
        Note over UC: resolved at that Venue, no place is searched
      else not found, or found without a place id
        UC->>Venue: SearchPlace "once per name and admin area"
        UC->>Venue: SelectPlace "among places in the area, the one named like the listed venue, else the most relevant"
        alt no place chosen
          Note over UC: unresolved, staged below without a resolved place id
        else a Venue was found by name and the place has another name
          Note over UC: unresolved, staged below without a resolved place id,<br/>the Venue takes no place
        else otherwise
          UC->>Venue: GetByPlaceID
          alt a Venue holds the place id
            Note over UC: resolved at that Venue
          else no holder, a Venue was found by name
            UC->>Venue: BackfillPlaceID
          else no holder, no Venue was found by name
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
    alt same concert as a prepared Event
      Note over UC: to be stored in that Event
    else the Artist's Event is already stored under the name
      opt only its EventDraft knows the start time, and no other Event has it
        UC->>Concert: FillEventStartTimes
      end
    else the event brings a start time and the Artist's Event has none
      alt another Event at the Venue has that start time, or the Artist has another Event on the date that the search did not list
        UC->>ConcertCandidate: Upsert
      else otherwise
        UC->>Concert: FillEventStartTimes
      end
    else another Artist's Event with the same start time and name
      Note over UC: to be published, the Artist joins its performers
    else the same concert listed differently, or a further concert of the day without evidence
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
UC->>ConcertSearch: MarkFound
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

For each discovered series, CreateFromDiscovered SHALL decide the Venue of each of its events (see "Re-discovery of the artist's own event" and "Venue resolution") before choosing the series' Series, in this order:

1. "The Series of the artist's own show";
2. for a TOUR series only, "The upcoming tour of the same title";
3. otherwise a new Series created with the discovered title, type and source page (Series.Create) before any of its events is stored or staged.

#### Scenario: New tour
- **WHEN** none of a tour's events matches an Event of the Artist and the Artist has no upcoming discovered tour of the same title
- **THEN** one TOUR Series is created and all its events go under it

### Requirement: The type of a new Series comes from the discovery

The Series type SHALL come from the discovery, never from the number of events.

#### Scenario: Tour discovered with one date
- **WHEN** a TOUR series is discovered with one event and joins no Series
- **THEN** the new Series is a TOUR Series

### Requirement: The Series of the artist's own show

CreateFromDiscovered SHALL look up the Artist's Events on the series' dates (Concert.FindEventsByArtistAndDate). The series SHALL go under the Series of one of those Events that the Artist performs at alone and that has no publish state, that has the date of one of the series' events, and that either is listed under that event's listed venue name (see Event, "Listed under a name") or is at that event's Venue — the one with the smallest id when several match.

#### Scenario: Re-discovered tour joins its series
- **WHEN** a tour is discovered again and one of its dates matches an Event of the Artist at the same venue
- **THEN** all its events go under that Event's Series and no Series is created

#### Scenario: Same-day show at another venue does not join
- **WHEN** the Artist has an Event on one of the tour's dates at a different venue
- **THEN** the tour does not join that Event's Series

#### Scenario: Same venue under another name joins
- **WHEN** a tour lists "京セラドーム大阪" on 2026-12-19, it resolves to Venue V, and the Artist's Event at V on 2026-12-19 is listed as "Kyocera Dome Osaka"
- **THEN** the tour's events go under that Event's Series

#### Scenario: Shared bill does not pull the tour into another Artist's Series
- **WHEN** the Artist performs together with another Artist at an Event of the other Artist's Series on one of the tour's dates, and at no other Event on its dates
- **THEN** the tour does not join that Series

### Requirement: The upcoming tour of the same title

A TOUR series that no Event on its dates gives a Series SHALL go under the Series with the same tour title (see Series, "Same tour title") among the Artist's upcoming discovered tours at the current time (Series.ListUpcomingToursByArtist) — the one with the smallest id when several match. A SINGLE series SHALL never join a Series by its title.

#### Scenario: Dates announced later join their tour
- **WHEN** a tour titled "2026 LE SSERAFIM TOUR “PUREFLOW”" brings only dates the Artist has no Event on, and the Artist's discovered TOUR Series "2026 LE SSERAFIM TOUR 'PUREFLOW'" has an Event after the current date
- **THEN** the tour's events go under that Series and no Series is created

#### Scenario: Tour already over is not joined
- **WHEN** the Artist's discovered TOUR Series of the same title has only Events dated before the current date
- **THEN** a new TOUR Series is created

#### Scenario: Standalone show is not joined by title
- **WHEN** a SINGLE series titled "Live" is discovered and the Artist has an upcoming SINGLE Series titled "Live"
- **THEN** a new SINGLE Series is created

### Requirement: Re-discovery of the artist's own event

When the Artist has an Event on an event's date listed under the event's listed venue name (see Event, "Listed under a name"), CreateFromDiscovered SHALL NOT look up the venue and SHALL use that Event's Venue; otherwise the event's Venue comes from "Venue resolution". It SHALL then compare the event with the Artist's Events at that Venue and date, under whatever name (see "The start time of the artist's own Event" and the five requirements after it).

#### Scenario: Name kept from an earlier review

- **WHEN** the Artist's Event is listed as "京セラドーム大阪" at 17:00 with "Kyocera Dome Osaka" among its other listed venue names, and the event lists "Kyocera Dome Osaka" at 17:00
- **THEN** nothing is stored and no venue is looked up

### Requirement: The start time of the artist's own Event

When one of the Artist's Events at the event's Venue and date has the same start time as the event (or both have none), nothing SHALL be stored if that Event is listed under the event's listed venue name, except that an Event in the catalog whose start time only its EventDraft knows SHALL be filled with the found times (Concert.FillEventStartTimes). If that Event is not listed under the event's name, the event SHALL be staged (ConcertCandidate.Upsert) and not published.

#### Scenario: Exact re-discovery

- **WHEN** the event matches the Artist's Event at the same venue, date and start time
- **THEN** nothing is stored and no venue is looked up

#### Scenario: Same show under another name

- **WHEN** the Artist's Event at Venue V on 2026-12-19 is listed as "京セラドーム大阪" at 17:00, and the event lists "Kyocera Dome Osaka" at 17:00 and resolves to V
- **THEN** the event is staged and nothing is published

### Requirement: No start time beside the artist's own Event with one

When the event has no start time and one of the Artist's Events at its Venue and date has one, nothing SHALL be stored if that Event is listed under the event's listed venue name; otherwise the event SHALL be staged (ConcertCandidate.Upsert) and not published.

#### Scenario: Start time unknown in a later listing

- **WHEN** the Artist's Event at Venue V is listed as "Zepp Haneda(TOKYO)" at 18:00 and the event lists "Zepp Haneda(TOKYO)" without a start time
- **THEN** nothing is stored

#### Scenario: Start time unknown under another name

- **WHEN** the Artist's Event at Venue V is listed as "京セラドーム大阪" at 17:00 and the event lists "Kyocera Dome Osaka" without a start time and resolves to V
- **THEN** the event is staged and nothing is published

### Requirement: A start time for the artist's own unknown-start Event

When the event brings a start time and one of the Artist's Events at its Venue and date has none, "A second concert of the day needs evidence" SHALL first check the Artist's Events at other Venues and stage the event when it applies; otherwise the time SHALL be filled onto that Event (Concert.FillEventStartTimes) and nothing else stored, unless "A start time another Event has is staged" or "A start time is not filled onto an Organizer's Event" applies.

#### Scenario: Start time announced

- **WHEN** the Artist's Event at that venue and date has no start time and the event starts at 18:00
- **THEN** the Event now starts at 18:00 and no new Event is stored

#### Scenario: Start time announced under another name

- **WHEN** the Artist's Event at Venue V on 2026-12-19 is listed as "Kyocera Dome Osaka" without a start time, and the event lists "京セラドーム大阪" at 17:00 and resolves to V
- **THEN** that Event now starts at 17:00 and no new Event is stored

### Requirement: A start time is not filled onto an Organizer's Event

When the Artist's Event a start time would be filled onto has a publish state (an Organizer's), it SHALL NOT be filled: nothing is stored if it is listed under the event's listed venue name, else the event is staged (ConcertCandidate.Upsert).

#### Scenario: Organizer's unknown-start event already listed under the name

- **WHEN** the Artist's Organizer's Event at Venue V without a start time is listed under the event's name, and the event starts at 18:00 with no other Event at that time
- **THEN** nothing is stored and the Organizer's Event is unchanged

#### Scenario: Organizer's unknown-start event under another name

- **WHEN** the Artist's Organizer's Event at Venue V without a start time is listed under another name, and the event starts at 18:00 with no other Event at that time
- **THEN** the event is staged and the Organizer's Event is unchanged

### Requirement: An unknown-start Event takes one event of a batch

One unknown-start Event of the Artist SHALL be filled, or, for an Organizer's, matched, by at most one event of the batch (across series). The same start time listed again by another series of the batch SHALL be handled as the event that took it: nothing is stored when that Event is listed under the event's name, and the event is staged otherwise.

#### Scenario: Two new start times for one unknown-start event

- **WHEN** the Artist's Event has no start time and the batch brings 13:00 and 18:00 at that venue and date
- **THEN** the Event is filled with 13:00, and 18:00 is published because one search listed both

#### Scenario: Two start times beside an Organizer's unknown-start event

- **WHEN** the Artist's Organizer's Event at Venue V without a start time is listed under the events' name, and the batch brings 13:00 and 18:00 at that venue and date
- **THEN** nothing is stored for 13:00 and 18:00 is handled as a new event

#### Scenario: Same start time of two series beside an Organizer's unknown-start event

- **WHEN** the Artist's Organizer's Event at Venue V without a start time is listed under "Zepp Haneda", and one series of the batch lists it at 18:00 under that name and another series lists it at 18:00 under "Zepp Haneda(TOKYO)", resolving to V
- **THEN** nothing is stored for the first, and the second is staged and not published

#### Scenario: Two series each bring a start time beside an Organizer's unknown-start event

- **WHEN** the Artist's Organizer's Event at Venue V without a start time is listed under the events' name, and one series of the batch brings 13:00 and another brings 18:00 at that venue and date
- **THEN** nothing is stored for 13:00 and 18:00 is handled as a new event

### Requirement: An event the artist's own Events do not settle goes on

An event that the comparison with the Artist's Events at its Venue and date does not settle SHALL go on to "A second concert of the day needs evidence" and then to the collision check.

#### Scenario: Another start time than the artist's own Event

- **WHEN** one search lists an Artist's concerts at one Venue and date at 13:00 and at 18:00, and the Artist's Event there starts at 13:00
- **THEN** the event at 18:00 is published as a further Event

### Requirement: Venue resolution

For any other event that has an admin area and a time zone, one whose Venue "Re-discovery of the artist's own event" does not give, CreateFromDiscovered SHALL use the Venue with the listed venue name and admin area (Venue.GetByListedName) when it has a place id. Otherwise it SHALL look up places (Venue.SearchPlace), at most once per name and admin area within the batch, and choose one (Venue.SelectPlace). Any lookup failure other than no match SHALL fail the whole batch.

#### Scenario: Catalog unavailable
- **WHEN** the venue lookup fails with Unavailable
- **THEN** CreateFromDiscovered fails and the discovery is processed again later

#### Scenario: Name already stored
- **WHEN** an event lists "The Eastern" in US-GA and the Venue with that name and admin area has a place id
- **THEN** that Venue is used, no place is searched, and the Venue keeps its place id

#### Scenario: Name of a merged Venue
- **WHEN** an event lists "Terminal 5" in US-NY and the Venue with a place id that has "Terminal 5" among its other listed venue names is in US-NY
- **THEN** that Venue is used and no Venue is created

### Requirement: The Venue of a chosen place

With a place chosen, CreateFromDiscovered SHALL use, in this order: the Venue holding the place id (Venue.GetByPlaceID); the Venue with the listed venue name, giving it the place id (Venue.BackfillPlaceID); a new Venue (Venue.Create) named by the listed venue name, with the place id, the place's coordinates with the time they were read, the listed venue name, and the discovered admin area and time zone. The place's canonical name SHALL be used only to choose the place and SHALL NOT be stored.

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

For a resolved event not settled above, CreateFromDiscovered SHALL look up the Events at its Venue and date (Concert.FindEventsByVenueAndDate). Unless "A shared bill joins the other Artist's Event" applies, the event collides when an Event there has the same start time, or either of the two has none, or "A second concert of the day needs evidence" stages it. A colliding event SHALL be staged and not published; any other SHALL be published under the series' Series with the Artist as performer.

#### Scenario: Shared bill without a start time

- **WHEN** another Artist's Event at the resolved Venue and date has no start time and the event has none
- **THEN** the event is staged

#### Scenario: Unknown start next to a known start

- **WHEN** the event has no start time and an Event at that Venue and date starts at 18:00
- **THEN** the event is staged

#### Scenario: Known start next to an unknown-start event

- **WHEN** the event starts at 18:00 and the only Event at that Venue and date is another Artist's, without a start time
- **THEN** the event is staged and nothing is published

#### Scenario: Genuinely new

- **WHEN** no Event is at the resolved Venue and date
- **THEN** the event is published under the series' Series

### Requirement: A shared bill joins the other Artist's Event

The Events at the Venue and date of a resolved event not settled above are all other Artists' Events at this point. When one of them has no publish state, has the same known start time and is listed under the event's listed venue name, the event SHALL be published: Concert.Create stores it in that Event's slot, which adds the Artist to its performers.

#### Scenario: Shared bill under the same name

- **WHEN** Artist B's Event at Venue V on 2026-12-22 starts at 18:00 and is listed as "Zepp Haneda(TOKYO)", and Artist A's event lists "Zepp Haneda (TOKYO)" at 18:00 and resolves to V
- **THEN** no Event is added, A and B both perform at that Event, and A's followers are told about it

#### Scenario: Organizer's event at the same slot

- **WHEN** an Organizer's Event at the resolved Venue, date and start time is listed under the event's name
- **THEN** the event is staged and the Organizer's Event is unchanged

### Requirement: How a colliding event is staged

A colliding event SHALL be staged with ConcertCandidate.Upsert; it carries the resolved place id when its venue was resolved, and none when it reused the Artist's existing Event's Venue. The RejectedConcert SHALL NOT be consulted.

#### Scenario: Same slot as an existing event

- **WHEN** another Artist's Event at the resolved Venue, date and start time exists under another listed venue name
- **THEN** the event is staged with its resolved place id and not published

### Requirement: A Concert already decided to be published counts as an Event

A Concert this series has already decided to publish counts as an Event at its Venue and date for the events decided after it, except that it is not stored and so cannot be filled: an event collides with it, and SHALL be staged even as a shared bill, when it has the same start time or when either of the two has no start time. Published events go out together with the series' other published events (see "The published events of a series are created together").

#### Scenario: Start time beside a start-less event of the batch

- **WHEN** one series lists the Artist at Venue V on 2026-12-31 without a start time and then at 18:00, and no Event is stored there
- **THEN** the event without a start time is published and the one at 18:00 is staged

### Requirement: Each batch reports what it did

At the end of a batch, whether it completed or failed, CreateFromDiscovered SHALL send one "concert ingest completed" signal for product analytics, under the trace of the discovery it handles, carrying the Artist, whether the batch completed or failed, and the numbers of events it published, staged for review, filled in on an existing Event and kept as conflicts. A failure to send it SHALL NOT change the batch.

#### Scenario: Mixed batch
- **WHEN** a batch publishes 3 events and stages 1 for review
- **THEN** one signal is sent with 3 published and 1 staged, in the same trace as the search that found them

### Requirement: A failed batch reports what it had done

A failed batch SHALL report what it had done before failing; each redelivery of a failed batch is a batch of its own.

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

For each series, CreateFromDiscovered SHALL publish every event it decides to publish in one Concert.Create call with the Artist as performer, after deciding for each event of the series whether to publish, stage, fill, merge or skip it. Concert.Create then tells the Artist's followers about them once per Series. A series that publishes nothing SHALL NOT call Concert.Create. When Concert.Create fails, the batch SHALL fail.

#### Scenario: Three-stop tour
- **WHEN** three events of a tour are to be published
- **THEN** Concert.Create is called once with the three events

#### Scenario: Everything staged
- **WHEN** every event of a series is staged
- **THEN** Concert.Create is not called for that series

#### Scenario: Concerts cannot be created
- **WHEN** Concert.Create fails with Unavailable for a series
- **THEN** CreateFromDiscovered fails and the batch is processed again later

### Requirement: The Series of each published Concert

Each Concert that CreateFromDiscovered publishes SHALL be under the series' Series, except one stored in another Artist's Event slot (see "A shared bill joins the other Artist's Event"), which is under that Event's Series.

#### Scenario: New date and a shared bill in one series
- **WHEN** a tour brings one new date and one date at another Artist's Event slot under the same listed venue name and start time
- **THEN** Concert.Create is called once with both Concerts, the second under the other Artist's Event's Series

### Requirement: What a staged event carries

A ConcertCandidate staged by CreateFromDiscovered SHALL carry the event's listed venue name, its admin area and time zone when discovery found them, its start and open times as times of day at the venue as the source stated them, and the resolved place id: the chosen place's, or that of the Venue found by its name. It SHALL NOT carry a venue name or coordinates read from the map catalog.

#### Scenario: Staged collision with a resolved place
- **WHEN** an event in JP-13 with time zone Asia/Tokyo, starting at 18:00, collides after its venue was resolved to place P named "Zepp Haneda (TOKYO)" by the map catalog
- **THEN** the ConcertCandidate carries the listed venue name, JP-13, Asia/Tokyo, the start time 18:00 and the resolved place id P, and no name or coordinates from the map catalog

#### Scenario: Staged at a Venue found by its name
- **WHEN** an event collides at a Venue that was found by its listed venue name and holds place id P
- **THEN** the ConcertCandidate carries the resolved place id P, and a later discovery of the event refreshes it instead of storing a second one

### Requirement: One batch at a time

CreateFromDiscovered SHALL process one batch at a time across all Artists: a batch handed over while another is being processed SHALL wait until that one has ended, and then be processed. Two batches therefore never decide or store events at the same time. A batch an admin runs again (resume or fork) SHALL wait in the same way.

#### Scenario: Two Artists of one concert found together
- **WHEN** the batches of Artist A and Artist B, who both play Venue V on 2026-12-22 at 18:00, are handed over at the same time
- **THEN** B's batch is processed after A's has ended, finds A's Event and adds B as its performer

#### Scenario: Run again by an admin
- **WHEN** an admin resumes or forks a batch whose run ended while another batch is being processed
- **THEN** the batch waits until that one has ended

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

### Requirement: A start time another Event has is staged

When the start time to fill onto the Artist's Event is one that another Event at that Venue on that date has, CreateFromDiscovered SHALL stage the event (ConcertCandidate.Upsert) and not fill it, so the listing is not lost. This happens only beside an Event whose EventDraft gives it another start time.

#### Scenario: Time of another Artist's show
- **WHEN** the Artist's Event has no start time of its own and an EventDraft at 18:00, another Artist's Event there starts at 13:00, and the Artist is listed there at 13:00
- **THEN** the event is staged and neither Event changes

### Requirement: A listing without a start time keeps a prepared Event private

When the event has no start time and the Artist already performs at an Event in the catalog at that Venue and date, it SHALL NOT be the same concert as a prepared Event: "Re-discovery of the artist's own event" decides it, so a vague listing never shows fans a concert only an Organizer knows.

#### Scenario: Another spelling of a known show
- **WHEN** fans see the Artist at Venue V at 13:00, an Event only its Organizer knows there names the Artist at 18:00, and a search lists the Artist at V under another spelling without a start time
- **THEN** the event is staged and fans do not see the Organizer's Event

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

### Requirement: A stored Venue without a place takes only a place with its listed name

When the Venue with the event's listed venue name and admin area has no place id, and the chosen place does not have the listed name (Venue.SelectPlace), CreateFromDiscovered SHALL treat the event's venue as unresolved (see "Unresolved venue is staged") and SHALL leave the Venue without a place.

#### Scenario: Removed place does not come back
- **WHEN** the Venue "REDSUN" in JP-38 has no place id because its place was removed as wrong, and the search for an event listed there picks a place with another name
- **THEN** the event is staged without a resolved place id and the Venue still has no place id

#### Scenario: Place with the listed name is taken
- **WHEN** the Venue "Portbase" in JP-23 has no place id and the search picks a place named "PORTBASE" that no Venue holds
- **THEN** the Venue takes that place id and the event is at that Venue
