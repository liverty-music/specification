## ADDED Requirements

### Requirement: An Event outside the catalog is not a concert

An Event that is not in the catalog (Event, "In the catalog") SHALL NOT be a Concert: no Concert operation that lists or reads the catalog SHALL return it, and its id SHALL be treated there as an id that matches no Concert. An Event that is in the catalog SHALL be a Concert with its catalog details, whether or not it has an EventDraft. Only the operations that decide whether two records are one concert (Concert.FindEventsByVenueAndDate, Concert.FindEventsByArtistAndDate, Concert.Create and Concert.Merge) SHALL take Events outside the catalog into account.

#### Scenario: Prepared event not returned by id
- **WHEN** Concert.ListByIDs is given the id of an Event only its Organizer knows
- **THEN** that id is left out as unknown

#### Scenario: Discovered event being prepared
- **WHEN** Concert.ListByIDs is given the id of a discovered Event with an EventDraft
- **THEN** the Concert is returned with what discovery found, and nothing of the EventDraft

#### Scenario: Discovery finds a prepared event
- **WHEN** discovery finds a concert at the Venue, date and start time of an Event only its Organizer knows
- **THEN** that Event is found and no second Event is stored

## REMOVED Requirements

### Requirement: A draft event is not a concert

**Reason**: An Event that discovery found and an Organizer prepares is now one Event, so being DRAFT no longer decides whether it is a Concert; being in the catalog does.

**Migration**: Read "An Event outside the catalog is not a concert" instead.
