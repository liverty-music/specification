## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Collision is detected before any change

After resolving the Venue, Approve SHALL look up the Events at that Venue and date (Concert.FindEventsByVenueAndDate) and the Events of the ConcertCandidate's Artist on its date (Concert.FindEventsByArtistAndDate). The ConcertCandidate SHALL collide with every one of them, because only the admin can tell a second concert of the day from the same one listed differently (but see "A start time announced later is no collision"). With several, the conflict SHALL be with the first of: an Event at the Venue with the same start time, one there where either start time is unknown, any other there, one of the Artist at another Venue. Detection SHALL be repeated on every call.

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

### Requirement: Keep existing

When the ConcertCandidate collides and the resolution is keep existing, Approve SHALL record it in the RejectedConcert (RejectedConcert.Append) with the reason "duplicate of existing event" followed by the Event id and the reviewing admin's identity when known, add the ConcertCandidate's listed venue name to the Event's other listed venue names (Concert.AddOtherListedVenueName), make its Artist a performer of the Event (see "The Artist joins the Event as a performer"), remove the ConcertCandidate (ConcertCandidate.Delete), leave the Event's listed venue name, Venue and times unchanged, and return no conflict.

#### Scenario: Admin keeps the existing event

- **WHEN** an admin approves a colliding ConcertCandidate of the Event's own Artist choosing keep existing
- **THEN** the ConcertCandidate is logged as rejected and removed, the Event keeps its name and times, and it is also listed under the ConcertCandidate's name

#### Scenario: Same candidate found again

- **WHEN** after that, discovery finds the Artist's concert again under the ConcertCandidate's name at the same date and start time
- **THEN** nothing is stored and no ConcertCandidate is staged

### Requirement: Adopt the candidate

When the ConcertCandidate collides and the resolution is adopt the candidate, Approve SHALL replace the Event's listed venue name with the ConcertCandidate's, keeping the replaced name among its other listed venue names (Concert.UpdateEventListedVenueName), give the Event the ConcertCandidate's Venue and the start and open time it has (Concert.SetEventVenueAndTimes), make its Artist a performer of the Event (see "The Artist joins the Event as a performer"), keep the Event's id and Series, remove the ConcertCandidate, and return no conflict. Against an Event with a publish state (an Organizer's), adopt the candidate SHALL fail with FailedPrecondition and change nothing.

#### Scenario: Admin adopts the candidate's details

- **WHEN** an admin approves a colliding ConcertCandidate choosing adopt the candidate
- **THEN** the Event lists the ConcertCandidate's venue name, is still listed under its former name, gains any unknown time, and the ConcertCandidate is removed

#### Scenario: Organizer's event not adopted onto

- **WHEN** an admin chooses adopt the candidate for a ConcertCandidate colliding with an Organizer's PUBLISHED Event
- **THEN** Approve fails with FailedPrecondition, the Event keeps its listed venue name and times, and the ConcertCandidate is kept

#### Scenario: Known start time kept

- **WHEN** the Event starts at 18:00 and the ConcertCandidate has no start time and adopt the candidate is chosen
- **THEN** the Event still starts at 18:00 and lists the ConcertCandidate's venue name

#### Scenario: Concert moved to another hall

- **WHEN** the ConcertCandidate's Venue is another than the Event's and adopt the candidate is chosen
- **THEN** the Event is at the ConcertCandidate's Venue, is still listed under its former name, and fans who track it still do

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
- **THEN** the ConcertCandidate collides with it, and the other Event still has no start time

#### Scenario: Concert cannot be added

- **WHEN** Concert.Create fails with Unavailable
- **THEN** Approve fails with Unavailable and the ConcertCandidate is kept, so the admin can approve it again

#### Scenario: Last staged row of an empty series

- **WHEN** a fill-only approval removes the last ConcertCandidate of a Series with no Event
- **THEN** that Series is kept by Approve

### Requirement: Conflict without a choice changes nothing

When the ConcertCandidate collides and no resolution is chosen, Approve SHALL change nothing and return a conflict carrying the existing Event's id, its Series title, listed venue name, date, start and open time, and whether a second Event could exist beside it (Event, "Event identity is venue, date and start time"), together with the ConcertCandidate and its Artist.

#### Scenario: First approval of a duplicate

- **WHEN** an admin approves a colliding ConcertCandidate without a resolution
- **THEN** a conflict is returned and neither the Event nor the ConcertCandidate changes

#### Scenario: Another show is possible

- **WHEN** a ConcertCandidate at 18:00 collides with an Event at 13:00 at the same Venue
- **THEN** the conflict says that a second Event could exist

## REMOVED Requirements

### Requirement: Another Artist's Event becomes a shared bill

**Reason**: The Artist can no longer have a second Event without a start time beside the colliding one at one Venue, so there is nothing to merge.

**Migration**: See "The Artist joins the Event as a performer".
