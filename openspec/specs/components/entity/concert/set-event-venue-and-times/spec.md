# components/entity/concert/set-event-venue-and-times Specification

## Purpose

Corrects the Venue, start time and open time of a discovered Event when an admin accepts a later listing of the same concert.

## Requirements

### Requirement: Correct a discovered event

SetEventVenueAndTimes SHALL set the given Event's Venue, and its start time and open time where one is given; a time not given SHALL stay. What refers to the Event SHALL stay with it. It SHALL fail, changing nothing, with NotFound when no Event in the catalog has the id, and with FailedPrecondition when the Event is PUBLISHED or CANCELLED, when the Venue changes while the Event has an EventDraft, or when it would break the identity rule (Event, "Event identity is venue, date and start time").

#### Scenario: Start time corrected

- **WHEN** a discovered Event starts at 17:00 and 19:00 is given with the same Venue
- **THEN** the Event starts at 19:00 and fans who track it still do

#### Scenario: Concert moved to another hall

- **WHEN** a discovered Event is at Venue V and Venue W is given without times
- **THEN** the Event is at W with its times unchanged

#### Scenario: Venue of an event being prepared

- **WHEN** another Venue is given for a discovered Event with an EventDraft
- **THEN** it fails with FailedPrecondition and nothing changes

#### Scenario: Organizer's event

- **WHEN** the Event is PUBLISHED
- **THEN** it fails with FailedPrecondition and nothing changes

#### Scenario: Another event in the way

- **WHEN** the given Venue has an Event on that date without a start time
- **THEN** it fails with FailedPrecondition and nothing changes
