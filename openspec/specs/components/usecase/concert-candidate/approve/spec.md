# Approve

## Purpose

Approve lets an admin publish a ConcertCandidate under the Series it was proposed with, or, when it collides with an Event already in the catalog or with the Artist's own Event at another Venue, resolve the collision by keeping the existing Event or adopting the candidate's details onto it. Either resolution keeps one Event, records the other listed venue name and makes the candidate's Artist a performer of it (merging the Artist's own start-less Event into it), except on an Organizer's Event, which only keeping applies to.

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
opt the candidate has a resolved place id
  UC->>Venue: GetByPlaceID
end
opt no Venue found by place id
  UC->>Venue: GetByListedName
  alt found
    opt it has no place id and the candidate has one
      UC->>Venue: BackfillPlaceID
    end
  else not found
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
else collides, keep existing or adopt the candidate
  alt keep existing
    UC->>RejectedConcert: Append "duplicate of existing event"
    UC->>Concert: AddOtherListedVenueName
  else adopt the candidate
    break the Event is an Organizer's
      Note over UC: fail with FailedPrecondition, change nothing
    end
    UC->>Concert: UpdateEventListedVenueName
    UC->>Concert: FillEventStartTimes
  end
  opt the Event is not an Organizer's and the Artist does not perform at it
    alt the Artist has an Event without a start time at that Venue and date
      UC->>Concert: Merge
      opt Merge refuses with FailedPrecondition
        UC->>Concert: Create "the Artist at the Event's slot"
      end
    else otherwise
      UC->>Concert: Create "the Artist at the Event's slot"
    end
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

### Requirement: The venue is found or created

Approve SHALL take an optional admin area (a code or a name) and an optional time zone from the admin, and decide the Venue's admin area and time zone before any change:

- the admin area SHALL be the first-level Area that the admin's area resolves to (Area.Resolve) when the admin gives one, and the one the ConcertCandidate's admin area resolves to otherwise;
- the time zone SHALL be the admin's when the admin gives one; otherwise the time zone of that Area when it has one; otherwise the ConcertCandidate's time zone when it is one of the time zones of the Area's country.

Approve SHALL fail with InvalidArgument and change nothing when no admin area can be decided (the admin's area does not resolve, or the admin gives none and the ConcertCandidate's is absent or does not resolve), when no time zone can be decided, or when the admin's time zone is not one a Venue in that Area may have (see Venue, "Time zone of a venue").

Approve SHALL then find or create the Venue for the ConcertCandidate in this order: by resolved place id (Venue.GetByPlaceID); by listed venue name and that admin area (Venue.GetByListedName), giving that Venue the resolved place id when it has none (Venue.BackfillPlaceID); otherwise by creating it (Venue.Create) named by the listed venue name, with the listed venue name, that admin area and that time zone, and, when the ConcertCandidate has a resolved place id, that place id and the place's coordinates read from the map catalog by it (Venue.GetPlaceCoordinates) with the time they were read. A Venue that is found keeps its own name, admin area and time zone. When reading the coordinates fails with Unavailable, Approve SHALL fail with Unavailable and change nothing; when the map catalog has no such place or no coordinates for it, the Venue SHALL be created with the place id and without coordinates. A start or open time of the ConcertCandidate that does not exist on its date in the Venue's time zone, because the clocks skip it, SHALL be published as unknown.

#### Scenario: Time skipped at the venue
- **WHEN** a ConcertCandidate on 2027-03-14 that starts at 02:30 is approved at a Venue in America/New_York
- **THEN** the Event is published without a start time

#### Scenario: Unresolved concert candidate
- **WHEN** a ConcertCandidate with no resolved place id, admin area JP-13 and no time zone is approved and no Venue lists its name in JP-13
- **THEN** a Venue named after the listed venue name, in JP-13 with time zone Asia/Tokyo, with no place id and no coordinates, is created

#### Scenario: New venue at a resolved place
- **WHEN** a ConcertCandidate listing "Zepp Haneda(TOKYO)" in JP-13 with resolved place id P, which no Venue holds, is approved
- **THEN** a Venue named "Zepp Haneda(TOKYO)" is created with place id P and the coordinates just read for P with their fetch time

#### Scenario: Different place id for a stored venue
- **WHEN** the resolved place id matches no Venue but a Venue holds the listed venue name and admin area with no place id
- **THEN** that Venue is used and takes the resolved place id

#### Scenario: Admin gives the area and the time zone
- **WHEN** a ConcertCandidate without an admin area or a time zone is approved with the area "California" and the time zone America/Los_Angeles
- **THEN** its Venue is found or created in US-CA, and a created Venue has the time zone America/Los_Angeles

#### Scenario: Area still unknown
- **WHEN** a ConcertCandidate without an admin area is approved without an area
- **THEN** Approve fails with InvalidArgument and nothing changes

#### Scenario: Area the admin gives does not resolve
- **WHEN** an admin approves with the area JP-99
- **THEN** Approve fails with InvalidArgument and nothing changes

#### Scenario: Candidate staged with a lower-level code
- **WHEN** a ConcertCandidate staged with admin area FR-33 is approved without an area or a time zone
- **THEN** its Venue is found or created in FR-NAQ, and a created Venue has the time zone Europe/Paris

#### Scenario: Time zone still unknown
- **WHEN** a ConcertCandidate in US-TX, which has no time zone of its own, and without a time zone is approved without a time zone
- **THEN** Approve fails with InvalidArgument and nothing changes

#### Scenario: Time zone of another country
- **WHEN** an admin approves a ConcertCandidate in US-TX with the time zone Asia/Tokyo
- **THEN** Approve fails with InvalidArgument and nothing changes

#### Scenario: Time zone other than the Area's own
- **WHEN** an admin approves a ConcertCandidate in US-CA, whose time zone is America/Los_Angeles, with the time zone America/New_York
- **THEN** Approve fails with InvalidArgument and nothing changes

#### Scenario: Catalog down while creating the venue
- **WHEN** a new Venue must be created for a resolved place id and reading its coordinates fails with Unavailable
- **THEN** Approve fails with Unavailable and the ConcertCandidate is kept

### Requirement: Collision is detected before any change

After resolving the Venue, Approve SHALL look up the Events at that Venue and date (Concert.FindEventsByVenueAndDate) and the Events of the ConcertCandidate's Artist on its date (Concert.FindEventsByArtistAndDate). The ConcertCandidate collides with an Event at the Venue and date that has the same start time (or both have none); when the ConcertCandidate has no start time, with any Event there that has one; when it has a start time, with an Event of its Artist on its date with the same start time at another Venue, and with an Organizer's Event (one with a publish state) of its Artist at the Venue and date that has no start time. Detection SHALL be repeated on every call.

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

### Requirement: Conflict without a choice changes nothing

When the ConcertCandidate collides and no resolution is chosen, Approve SHALL change nothing and return a conflict carrying the existing Event's id, its Series title, listed venue name, date, start and open time, together with the ConcertCandidate and its Artist.

#### Scenario: First approval of a duplicate
- **WHEN** an admin approves a colliding ConcertCandidate without a resolution
- **THEN** a conflict is returned and neither the Event nor the ConcertCandidate changes

### Requirement: Keep existing

When the ConcertCandidate collides and the resolution is keep existing, Approve SHALL record it in the RejectedConcert (RejectedConcert.Append) with the reason "duplicate of existing event" followed by the Event id and the reviewing admin's identity when known, add the ConcertCandidate's listed venue name to the Event's other listed venue names (Concert.AddOtherListedVenueName), make its Artist a performer of the Event (see "Another Artist's Event becomes a shared bill"), remove the ConcertCandidate (ConcertCandidate.Delete), leave the Event's listed venue name, Venue and times unchanged, and return no conflict.

#### Scenario: Admin keeps the existing event
- **WHEN** an admin approves a colliding ConcertCandidate of the Event's own Artist choosing keep existing
- **THEN** the ConcertCandidate is logged as rejected and removed, the Event keeps its name and times, and it is also listed under the ConcertCandidate's name

#### Scenario: Same candidate found again
- **WHEN** after that, discovery finds the Artist's concert again under the ConcertCandidate's name at the same date and start time
- **THEN** nothing is stored and no ConcertCandidate is staged

### Requirement: Adopt the candidate

When the ConcertCandidate collides and the resolution is adopt the candidate, Approve SHALL replace the Event's listed venue name with the ConcertCandidate's, keeping the replaced name among its other listed venue names (Concert.UpdateEventListedVenueName), fill the Event's unknown start and open time from it (Concert.FillEventStartTimes), make its Artist a performer of the Event (see "Another Artist's Event becomes a shared bill"), leave its Venue, place id and Series title unchanged, remove the ConcertCandidate, and return no conflict. Against an Event with a publish state (an Organizer's Event), adopt the candidate SHALL fail with FailedPrecondition and change nothing.

#### Scenario: Admin adopts the candidate's details
- **WHEN** an admin approves a colliding ConcertCandidate choosing adopt the candidate
- **THEN** the Event lists the ConcertCandidate's venue name, is still listed under its former name, gains any unknown time, and the ConcertCandidate is removed

#### Scenario: Organizer's event not adopted onto
- **WHEN** an admin chooses adopt the candidate for a ConcertCandidate colliding with an Organizer's PUBLISHED Event
- **THEN** Approve fails with FailedPrecondition, the Event keeps its listed venue name and times, and the ConcertCandidate is kept

#### Scenario: Known start time kept
- **WHEN** the Event starts at 18:00 and the ConcertCandidate has no start time and adopt the candidate is chosen
- **THEN** the Event still starts at 18:00 and lists the ConcertCandidate's venue name

### Requirement: Publish a non-colliding concert candidate

When the ConcertCandidate does not collide, Approve SHALL ignore any resolution and:
- when it brings a start time and an Event of its Artist at the Venue and date has none, fill that Event's times (Concert.FillEventStartTimes) and add nothing; an Organizer's Event is never filled this way (see "Collision is detected before any change");
- otherwise add it as a Concert under the ConcertCandidate's Series with its Artist as performer (Concert.Create), never creating a Series. Concert.Create announces the new concert to the Artist's followers; when it fails, Approve SHALL fail with its error and keep the ConcertCandidate.

An Event at the Venue and date that its Artist does not perform at SHALL never be filled by Approve. It SHALL then remove the ConcertCandidate. A Series left with no Event and no ConcertCandidate stays until the daily removal of empty discovered Series.

#### Scenario: New concert
- **WHEN** a non-colliding ConcertCandidate is approved
- **THEN** an Event is added under its Series and the ConcertCandidate is removed

#### Scenario: Tour stop joins its tour
- **WHEN** a ConcertCandidate staged from a TOUR series is approved
- **THEN** its Event belongs to that TOUR Series and no Series is created

#### Scenario: Fill only
- **WHEN** the ConcertCandidate starts at 18:00 and its Artist's only Event at its Venue and date has no start time
- **THEN** that Event now starts at 18:00, no Event is added, and the ConcertCandidate is removed

#### Scenario: Another artist's unknown-start event is not filled
- **WHEN** the ConcertCandidate starts at 18:00 and the only Event at its Venue and date is another Artist's, without a start time
- **THEN** a new Event at 18:00 with the ConcertCandidate's Artist is added and the other Event still has no start time

#### Scenario: Concert cannot be added
- **WHEN** Concert.Create fails with Unavailable
- **THEN** Approve fails with Unavailable and the ConcertCandidate is kept, so the admin can approve it again

#### Scenario: Last staged row of an empty series
- **WHEN** a fill-only approval removes the last ConcertCandidate of a Series with no Event
- **THEN** that Series is kept by Approve

### Requirement: Another Artist's Event becomes a shared bill

When a ConcertCandidate is resolved by keep existing or adopt the candidate against an Event its Artist does not perform at and that has no publish state, Approve SHALL make the Artist a performer of that Event: when the Artist has an Event without a start time and without a publish state at the same Venue and date, by merging it into that Event (Concert.Merge), which tells nobody again, leaving the merged Event's Series in place; otherwise, or when Merge refuses because the Artist's Event is the last of a Series with a TicketSale, by storing the Artist's concert in that Event's slot (Concert.Create), which adds the Artist to the Event's performers and tells the Artist's followers (Concert.Created). When Merge fails for another reason, such as Unavailable, Approve SHALL fail and keep the ConcertCandidate. An Event the Artist already performs at, and an Event with a publish state, SHALL be left with their performers.

#### Scenario: Shared bill approved
- **WHEN** an admin approves a ConcertCandidate of SiM that collides with マキシマム ザ ホルモン's Event, choosing keep existing
- **THEN** that Event lists both Artists as performers, SiM's followers are told about it, and the ConcertCandidate is removed

#### Scenario: Organizer's event kept as it is
- **WHEN** an admin approves a ConcertCandidate that collides with an Organizer's PUBLISHED Event, choosing keep existing
- **THEN** that Event's performers are unchanged and the ConcertCandidate is removed

#### Scenario: Merge cannot run
- **WHEN** Merge fails with Unavailable while a shared bill is resolved
- **THEN** Approve fails with Unavailable, Concert.Create is not called, and the ConcertCandidate is kept

#### Scenario: Artist's unknown-start event merged
- **WHEN** the ConcertCandidate's Artist has an Event without a start time at the Venue and date of the other Artist's colliding Event at 18:00, and the admin chooses adopt the candidate
- **THEN** the 18:00 Event lists both Artists, the Event without a start time is gone, and nobody is told again

#### Scenario: Tour with a ticket sale is kept
- **WHEN** the same holds but the Artist's Event without a start time is the only Event of a Series with a discovered TicketSale
- **THEN** that Event and its Series' TicketSale stay, and the 18:00 Event lists both Artists

### Requirement: One decision per ConcertCandidate

Everything Approve stores for a ConcertCandidate, its removal included, SHALL be stored together or not at all, except the Venue. Approve and Reject of the same ConcertCandidate SHALL run one after the other, so the later one finds it gone and changes nothing. An Event that an Organizer took over meanwhile SHALL keep its listed venue name and times.

#### Scenario: Approved and rejected at once
- **WHEN** one admin approves a ConcertCandidate while another rejects it
- **THEN** either the concert is published and no RejectedConcert is recorded, or the RejectedConcert is recorded and no concert is published

#### Scenario: Discovery refreshes the ConcertCandidate meanwhile
- **WHEN** discovery stores new details of a ConcertCandidate while an admin approves it
- **THEN** the details that were approved are published, and the new details are not removed unseen
