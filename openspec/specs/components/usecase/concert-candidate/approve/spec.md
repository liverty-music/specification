# Approve

## Purpose

Approve lets an admin publish a ConcertCandidate under the Series it was proposed with, or, when it collides with an Event at its Venue on its date or of its Artist on that date, resolve the collision by keeping the existing Event, adopting the candidate's details onto it, or publishing the candidate as another show. Keeping and adopting leave one Event, record the other listed venue name and make the candidate's Artist a performer of it, except that an Organizer's published Event is left as it is and only keeping applies to it.

```mermaid
sequenceDiagram
autonumber
participant UC as ConcertCandidateUseCase.Approve
participant ConcertCandidate
participant Area
participant Venue
participant Concert
participant RejectedConcert
Note over UC: called by an admin, with an optional resolution, admin area and time zone
UC->>ConcertCandidate: GetByID
break NotFound
  Note over UC: succeed with no conflict, change nothing
end
UC->>Area: Resolve "the admin's area, else the candidate's"
break no admin area or time zone can be decided, or the admin's time zone does not fit the Area
  Note over UC: fail with InvalidArgument, change nothing
end
UC->>Venue: GetByListedName
opt no Venue found by name with a place id, and the candidate has a resolved place id
  UC->>Venue: GetByPlaceID
end
opt no Venue found by name with a place id, and none found by place id
  alt a Venue was found by name
    opt the candidate has a resolved place id
      UC->>Venue: BackfillPlaceID
    end
  else no Venue was found by name
    opt the candidate has a resolved place id
      UC->>Venue: GetPlaceCoordinates
      break catalog unavailable
        Note over UC: fail with Unavailable, change nothing
      end
    end
    UC->>Venue: Create
  end
end
Note over UC: from here one decision per ConcertCandidate at a time, all stored or nothing
UC->>ConcertCandidate: GetByID
break decided meanwhile
  Note over UC: succeed with no conflict, change nothing
end
UC->>Concert: FindEventsByVenueAndDate
UC->>Concert: FindEventsByArtistAndDate
alt collides and no resolution chosen
  Note over UC: change nothing, return the conflict
else collides, publish as another show
  break no second Event can exist there
    Note over UC: fail with FailedPrecondition, change nothing
  end
  UC->>Concert: Create
  UC->>ConcertCandidate: Delete
else collides with an Event only its Organizer knows
  break adopt the candidate at another Venue
    Note over UC: fail with FailedPrecondition, change nothing
  end
  UC->>Concert: Create "in that Event"
  UC->>ConcertCandidate: Delete
else collides, keep existing or adopt the candidate
  alt keep existing
    UC->>RejectedConcert: Append "duplicate of existing event"
    UC->>Concert: AddOtherListedVenueName
  else adopt the candidate
    break the Event is an Organizer's published one
      Note over UC: fail with FailedPrecondition, change nothing
    end
    UC->>Concert: UpdateEventListedVenueName
    UC->>Concert: SetEventVenueAndTimes
    opt a known start time was replaced
      UC->>RejectedConcert: Append "corrected listing"
    end
  end
  opt the Event has no publish state and the Artist does not perform at it
    UC->>Concert: Create "the Artist in that Event"
  end
  UC->>ConcertCandidate: Delete
else does not collide
  alt brings a start time and the Artist's Event there has none
    UC->>Concert: FillEventStartTimes
  else otherwise
    UC->>Concert: Create
    break Create fails
      Note over UC: fail, keep the ConcertCandidate
    end
  end
  UC->>ConcertCandidate: Delete
end
```

## Requirements

### Requirement: Approve of a missing concert candidate succeeds

When the ConcertCandidate does not exist (ConcertCandidate.GetByID NotFound) — already approved or rejected — Approve SHALL succeed with no conflict and change nothing.

#### Scenario: Double approval
- **WHEN** an admin approves a ConcertCandidate that a previous approval already removed
- **THEN** Approve succeeds and no Event is added

### Requirement: The admin area and time zone of the Venue are decided first

Approve SHALL take an optional admin area (a code or a name) and an optional time zone from the admin, and decide both for the Venue before any change:

- the admin area SHALL be the first-level Area that the admin's area resolves to (Area.Resolve) when given, and the one the ConcertCandidate's admin area resolves to otherwise;
- the time zone SHALL be the admin's when given; otherwise that Area's when it has one; otherwise the ConcertCandidate's when it is one of the time zones of the Area's country.

#### Scenario: Admin gives the area and the time zone
- **WHEN** a ConcertCandidate without an admin area or a time zone is approved with the area "California" and the time zone America/Los_Angeles
- **THEN** its Venue is found or created in US-CA, and a created Venue has the time zone America/Los_Angeles

#### Scenario: Candidate staged with a lower-level code
- **WHEN** a ConcertCandidate staged with admin area FR-33 is approved without an area or a time zone
- **THEN** its Venue is found or created in FR-NAQ, and a created Venue has the time zone Europe/Paris

### Requirement: An area or a time zone that cannot be decided fails Approve

Approve SHALL fail with InvalidArgument and change nothing when no admin area can be decided (the admin's area does not resolve, or the admin gives none and the ConcertCandidate's is absent or does not resolve), when no time zone can be decided, or when the admin's time zone is not one a Venue in that Area may have (see Venue, "Time zone of a venue").

#### Scenario: Area still unknown
- **WHEN** a ConcertCandidate without an admin area is approved without an area
- **THEN** Approve fails with InvalidArgument and nothing changes

#### Scenario: Area the admin gives does not resolve
- **WHEN** an admin approves with the area JP-99
- **THEN** Approve fails with InvalidArgument and nothing changes

#### Scenario: Time zone still unknown
- **WHEN** a ConcertCandidate in US-TX, which has no time zone of its own, and without a time zone is approved without a time zone
- **THEN** Approve fails with InvalidArgument and nothing changes

#### Scenario: Time zone of another country
- **WHEN** an admin approves a ConcertCandidate in US-TX with the time zone Asia/Tokyo
- **THEN** Approve fails with InvalidArgument and nothing changes

#### Scenario: Time zone other than the Area's own
- **WHEN** an admin approves a ConcertCandidate in US-CA, whose time zone is America/Los_Angeles, with the time zone America/New_York
- **THEN** Approve fails with InvalidArgument and nothing changes

### Requirement: The venue is found or created

Approve SHALL find or create the Venue for the ConcertCandidate in this order: the Venue with the listed venue name and the decided admin area (Venue.GetByListedName) when it has a place id; the Venue holding the resolved place id (Venue.GetByPlaceID); the Venue with that name and no place id, giving it the resolved place id if any (Venue.BackfillPlaceID); a new Venue (see "What a new Venue is created with"). A Venue that is found keeps its own name, admin area and time zone.

#### Scenario: Different place id for a stored venue
- **WHEN** a ConcertCandidate with a resolved place id is approved, the place id matches no Venue, but a Venue holds the listed venue name and admin area with no place id
- **THEN** that Venue is used and takes the resolved place id

#### Scenario: Listed name stored at another place
- **WHEN** the ConcertCandidate lists "Terminal 5" in US-NY with resolved place id P, and the Venue with that name and admin area holds place id Q
- **THEN** that Venue is used and keeps Q

### Requirement: What a new Venue is created with

A new Venue (Venue.Create) SHALL be named by the listed venue name, with that name, the decided admin area and time zone and, if any, the resolved place id and the place's coordinates read by it (Venue.GetPlaceCoordinates) with the time they were read. When reading them fails with Unavailable, Approve SHALL fail with Unavailable and change nothing; when the map catalog has no such place or no coordinates for it, the Venue SHALL be created with the place id and without coordinates.

#### Scenario: Unresolved concert candidate
- **WHEN** a ConcertCandidate with no resolved place id, admin area JP-13 and no time zone is approved and no Venue lists its name in JP-13
- **THEN** a Venue named after the listed venue name, in JP-13 with time zone Asia/Tokyo, with no place id and no coordinates, is created

#### Scenario: New venue at a resolved place
- **WHEN** a ConcertCandidate listing "Zepp Haneda(TOKYO)" in JP-13 with resolved place id P, which no Venue holds, is approved
- **THEN** a Venue named "Zepp Haneda(TOKYO)" is created with place id P and the coordinates just read for P with their fetch time

#### Scenario: Catalog down while creating the venue
- **WHEN** a new Venue must be created for a resolved place id and reading its coordinates fails with Unavailable
- **THEN** Approve fails with Unavailable and the ConcertCandidate is kept

### Requirement: A time the clocks skip is published as unknown

A start or open time of the ConcertCandidate that does not exist on its date in the Venue's time zone, because the clocks skip it, SHALL be published as unknown.

#### Scenario: Time skipped at the venue
- **WHEN** a ConcertCandidate on 2027-03-14 that starts at 02:30 is approved at a Venue in America/New_York
- **THEN** the Event is published without a start time

### Requirement: Collision is detected before any change

After resolving the Venue, Approve SHALL look up the Events at that Venue and date (Concert.FindEventsByVenueAndDate) and the Events of the ConcertCandidate's Artist on its date (Concert.FindEventsByArtistAndDate). The ConcertCandidate SHALL collide with every one of them, because only the admin can tell a second concert of the day from the same one listed differently (but see "A start time announced later is no collision"). Detection SHALL be repeated on every call.

#### Scenario: Same slot

- **WHEN** an Event exists at the Venue, date and start time of the ConcertCandidate
- **THEN** the ConcertCandidate collides with it

#### Scenario: Unknown start next to a known start

- **WHEN** the ConcertCandidate has no start time and an Event there starts at 18:00
- **THEN** the ConcertCandidate collides with it

#### Scenario: Organizer's event without a start time

- **WHEN** the ConcertCandidate starts at 18:00 and its Artist's Organizer's PUBLISHED Event at the Venue and date has no start time
- **THEN** the ConcertCandidate collides with that Event, which is not filled

#### Scenario: Same artist at another venue

- **WHEN** the ConcertCandidate starts at 18:00 on 2027-08-28 and its Artist's Event on that date starts at 18:00 at another Venue
- **THEN** the ConcertCandidate collides with that Event

#### Scenario: Another start time at the venue

- **WHEN** the ConcertCandidate starts at 19:00 and an Event there starts at 17:00
- **THEN** the ConcertCandidate collides with it

#### Scenario: Same artist elsewhere without a start time

- **WHEN** the ConcertCandidate has no start time and its Artist's Event on that date is at another Venue
- **THEN** the ConcertCandidate collides with that Event

### Requirement: Which of several colliding Events the conflict is with

When the ConcertCandidate collides with several Events, the conflict SHALL be with the first of: an Event at the Venue with the same start time, one there where either start time is unknown, any other there, one of the Artist at another Venue.

#### Scenario: Two events at the venue

- **WHEN** the ConcertCandidate starts at 18:00 and two Events at its Venue and date start at 17:00 and at 18:00
- **THEN** the conflict is with the Event at 18:00

### Requirement: Conflict without a choice changes nothing

When the ConcertCandidate collides and no resolution is chosen, Approve SHALL change nothing and return a conflict carrying the existing Event's id, its Series title, listed venue name, date, start and open time, and whether a second Event could exist beside it (Event, "Event identity is venue, date and start time"), together with the ConcertCandidate and its Artist.

#### Scenario: First approval of a duplicate

- **WHEN** an admin approves a colliding ConcertCandidate without a resolution
- **THEN** a conflict is returned and neither the Event nor the ConcertCandidate changes

#### Scenario: Another show is possible

- **WHEN** a ConcertCandidate at 18:00 collides with an Event at 13:00 at the same Venue
- **THEN** the conflict says that a second Event could exist

### Requirement: Keep existing

When the ConcertCandidate collides and the resolution is keep existing, Approve SHALL add the ConcertCandidate's listed venue name to the Event's other listed venue names (Concert.AddOtherListedVenueName), make its Artist a performer of the Event (see "The Artist joins the Event as a performer"), remove the ConcertCandidate (ConcertCandidate.Delete), leave the Event's listed venue name, Venue and times unchanged, and return no conflict.

#### Scenario: Admin keeps the existing event

- **WHEN** an admin approves a colliding ConcertCandidate of the Event's own Artist choosing keep existing
- **THEN** the ConcertCandidate is logged as rejected and removed, the Event keeps its name and times, and it is also listed under the ConcertCandidate's name

#### Scenario: Same candidate found again

- **WHEN** after that, discovery finds the Artist's concert again under the ConcertCandidate's name at the same date and start time
- **THEN** nothing is stored and no ConcertCandidate is staged

### Requirement: Keep existing records the candidate as rejected

When keep existing resolves a collision, Approve SHALL record the ConcertCandidate in the RejectedConcert (RejectedConcert.Append) with the reason "duplicate of existing event" followed by the Event id and the reviewing admin's identity when known, unless "Resolving against an event only an Organizer prepares" applies.

#### Scenario: Reason recorded for a kept event

- **WHEN** an admin approves a ConcertCandidate that collides with the Event E, choosing keep existing
- **THEN** the RejectedConcert records the reason "duplicate of existing event" followed by the id of E, and the admin's identity

### Requirement: Adopt the candidate

When adopt the candidate resolves a collision, Approve SHALL replace the Event's listed venue name with the ConcertCandidate's, keeping the replaced name among its other listed venue names (Concert.UpdateEventListedVenueName), give the Event the ConcertCandidate's Venue and the start and open time it has (Concert.SetEventVenueAndTimes), make its Artist a performer (see "The Artist joins the Event as a performer"), remove the ConcertCandidate, and return no conflict.

#### Scenario: Admin adopts the candidate's details

- **WHEN** an admin approves a colliding ConcertCandidate choosing adopt the candidate
- **THEN** the Event lists the ConcertCandidate's venue name, is still listed under its former name, gains any unknown time, and the ConcertCandidate is removed

#### Scenario: Known start time kept

- **WHEN** the Event starts at 18:00 and the ConcertCandidate has no start time and adopt the candidate is chosen
- **THEN** the Event still starts at 18:00 and lists the ConcertCandidate's venue name

### Requirement: Adopting a candidate keeps the Event and its Series

Adopt the candidate SHALL keep the Event's id and Series.

#### Scenario: Concert moved to another hall

- **WHEN** the ConcertCandidate's Venue is another than the Event's and adopt the candidate is chosen
- **THEN** the Event is at the ConcertCandidate's Venue, is still listed under its former name, and fans who track it still do

### Requirement: An Organizer's Event does not adopt a candidate

Against an Event with a publish state (an Organizer's), adopt the candidate SHALL fail with FailedPrecondition and change nothing, unless "Resolving against an event only an Organizer prepares" applies.

#### Scenario: Organizer's event not adopted onto

- **WHEN** an admin chooses adopt the candidate for a ConcertCandidate colliding with an Organizer's PUBLISHED Event
- **THEN** Approve fails with FailedPrecondition, the Event keeps its listed venue name and times, and the ConcertCandidate is kept

### Requirement: Publish a non-colliding concert candidate

When the ConcertCandidate does not collide, Approve SHALL ignore any resolution and, unless "A start time is filled onto the Artist's own Event" applies, add it as a Concert under the ConcertCandidate's Series with its Artist as performer (Concert.Create), never creating a Series. It SHALL then remove the ConcertCandidate. A Series left with no Event and no ConcertCandidate stays until the daily removal of empty discovered Series.

#### Scenario: New concert

- **WHEN** a non-colliding ConcertCandidate is approved
- **THEN** an Event is added under its Series and the ConcertCandidate is removed

#### Scenario: Tour stop joins its tour

- **WHEN** a ConcertCandidate staged from a TOUR series is approved
- **THEN** its Event belongs to that TOUR Series and no Series is created

#### Scenario: Last staged row of an empty series

- **WHEN** a fill-only approval removes the last ConcertCandidate of a Series with no Event
- **THEN** that Series is kept by Approve

### Requirement: A start time is filled onto the Artist's own Event

When a non-colliding ConcertCandidate brings a start time and an Event of its Artist at the Venue and date has none, Approve SHALL fill that Event's times (Concert.FillEventStartTimes), add nothing and remove the ConcertCandidate; an Organizer's Event is never filled this way (see "Collision is detected before any change"). An Event at the Venue and date that the ConcertCandidate's Artist does not perform at SHALL never be filled by Approve.

#### Scenario: Fill only

- **WHEN** the ConcertCandidate starts at 18:00 and its Artist's only Event at its Venue and date has no start time
- **THEN** that Event now starts at 18:00, no Event is added, and the ConcertCandidate is removed

#### Scenario: Another artist's unknown-start event is not filled

- **WHEN** the ConcertCandidate starts at 18:00 and the only Event at its Venue and date is another Artist's, without a start time
- **THEN** the ConcertCandidate collides with it, and the other Event still has no start time

### Requirement: A Concert that cannot be added keeps the candidate

Concert.Create announces the new concert to the Artist's followers; when it fails, Approve SHALL fail with its error and keep the ConcertCandidate.

#### Scenario: Concert cannot be added

- **WHEN** Concert.Create fails with Unavailable
- **THEN** Approve fails with Unavailable and the ConcertCandidate is kept, so the admin can approve it again

### Requirement: One decision per ConcertCandidate

Everything Approve stores for a ConcertCandidate, its removal included, SHALL be stored together or not at all, except the Venue. Approve and Reject of the same ConcertCandidate SHALL run one after the other, so the later one finds it gone and changes nothing. An Event that an Organizer took over meanwhile SHALL keep its listed venue name and times.

#### Scenario: Approved and rejected at once
- **WHEN** one admin approves a ConcertCandidate while another rejects it
- **THEN** either the concert is published and no RejectedConcert is recorded, or the RejectedConcert is recorded and no concert is published

#### Scenario: Discovery refreshes the ConcertCandidate meanwhile
- **WHEN** discovery stores new details of a ConcertCandidate while an admin approves it
- **THEN** the details that were approved are published, and the new details are not removed unseen

### Requirement: Publish as another show

When the ConcertCandidate collides and the resolution is publish as another show, Approve SHALL add it as a Concert under its Series with its Artist as performer (Concert.Create), leave the collided Event unchanged, and remove the ConcertCandidate. It SHALL fail with FailedPrecondition and change nothing when the identity rule (Event, "Event identity is venue, date and start time") leaves no room: one Venue and a shared start time, own or EventDraft, or either without one.

#### Scenario: Evening show after a matinee

- **WHEN** an admin chooses publish as another show for a ConcertCandidate at 18:00 that collides with an Event at 13:00 at the same Venue
- **THEN** a second Event at 18:00 is added, the Artist's followers are told, and the ConcertCandidate is removed

#### Scenario: Time an EventDraft holds

- **WHEN** the Event shows 13:00 and has an EventDraft at 18:00, and publish as another show is chosen for a ConcertCandidate at 18:00 at that Venue
- **THEN** Approve fails with FailedPrecondition and the ConcertCandidate is kept

#### Scenario: Second show beside a prepared one without a time of its own

- **WHEN** the Event has no start time of its own and an EventDraft at 18:00, and publish as another show is chosen for a ConcertCandidate at 13:00 at that Venue
- **THEN** a second Event at 13:00 is added and the ConcertCandidate is removed

#### Scenario: Start time still unknown

- **WHEN** an admin chooses publish as another show for a ConcertCandidate without a start time beside an Event at the same Venue
- **THEN** Approve fails with FailedPrecondition and the ConcertCandidate is kept

### Requirement: Resolving against an event only an Organizer prepares

When the ConcertCandidate collides with an Event that is not in the catalog, keep existing and adopt the candidate SHALL both store the ConcertCandidate in that Event at the Event's Venue (Concert.Create naming the Event), leaving its EventDraft unchanged, and remove the ConcertCandidate; no RejectedConcert is recorded, because fans see the ConcertCandidate's details. This replaces "Keep existing", "Adopt the candidate" and "The Artist joins the Event as a performer" for such an Event.

#### Scenario: Same concert as a prepared one

- **WHEN** an admin chooses keep existing for a ConcertCandidate at 17:00 that collides with an Event only its Organizer knows at 18:00
- **THEN** fans see the Concert at 17:00, the EventDraft still starts at 18:00, and no second Event exists

### Requirement: An EventDraft fixes the Venue of its Event

Against an Event that is not in the catalog, adopt the candidate SHALL fail with FailedPrecondition and change nothing when the ConcertCandidate's Venue is another one, because the EventDraft fixes the Venue.

#### Scenario: Prepared at another venue

- **WHEN** an admin chooses adopt the candidate for a ConcertCandidate at Venue W that collides with an Event of the Artist at Venue V only its Organizer knows
- **THEN** Approve fails with FailedPrecondition and nothing changes

### Requirement: The Artist joins the Event as a performer

When a ConcertCandidate is resolved by keep existing or adopt the candidate against an Event its Artist does not perform at and that has no publish state, Approve SHALL store the Artist's concert in that Event (Concert.Create naming the Event), which makes the Artist a performer and tells the Artist's followers. It SHALL give no start or open time, so the Event's times stay as the resolution leaves them. An Event the Artist already performs at, or with a publish state, SHALL keep its performers.

#### Scenario: Shared bill approved

- **WHEN** an admin approves a ConcertCandidate of SiM that collides with マキシマム ザ ホルモン's Event, choosing keep existing
- **THEN** that Event lists both Artists as performers, SiM's followers are told about it, and the ConcertCandidate is removed

#### Scenario: Organizer's event kept as it is

- **WHEN** an admin approves a ConcertCandidate that collides with an Organizer's PUBLISHED Event, choosing keep existing
- **THEN** that Event's performers are unchanged and the ConcertCandidate is removed

#### Scenario: Unknown start time kept

- **WHEN** an admin chooses keep existing for a ConcertCandidate at 19:00 that collides with another Artist's Event without a start time
- **THEN** that Event lists both Artists and still has no start time

### Requirement: A start time announced later is no collision

An Event of the ConcertCandidate's own Artist at the Venue without a start time and without a publish state SHALL be the same concert and be filled, not collide, when the ConcertCandidate brings a start time and no other Event is at the Venue and date or the Artist's on the date.

#### Scenario: Known start next to another Artist's unknown start

- **WHEN** the ConcertCandidate starts at 18:00 and another Artist's Event there has no start time
- **THEN** the ConcertCandidate collides with it

### Requirement: A replaced start time is recorded as a corrected listing

When adopt the candidate replaced a known start time of the Event's own, also one beside an EventDraft, Approve SHALL record the replaced listing in the RejectedConcert (RejectedConcert.Append) for each Artist performing at the Event, with the reason "corrected listing" followed by the Event id, so that a source that still shows it stages nothing.

#### Scenario: Start time corrected

- **WHEN** the Event starts at 17:00, the ConcertCandidate at 19:00, and adopt the candidate is chosen
- **THEN** the Event starts at 19:00, and the next search that still lists 17:00 stages nothing

### Requirement: Adopt the candidate fails where the Event cannot take its Venue

When Concert.SetEventVenueAndTimes refuses the ConcertCandidate's Venue or times, adopt the candidate SHALL fail with FailedPrecondition and change nothing.

#### Scenario: Hall of an event being prepared

- **WHEN** the Event is in the catalog and has an EventDraft and the ConcertCandidate's Venue is another
- **THEN** Approve fails with FailedPrecondition and nothing changes
