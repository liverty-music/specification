## ADDED Requirements

### Requirement: Admins are told of places that may be wrong

When a batch created a Venue with a place that does not have the listed name (Venue.SelectPlace), or gave an existing Venue such a place (Venue.BackfillPlaceID), CreateFromDiscovered SHALL tell the admins within 10 minutes after the batch, whether it completed or failed: once for the batch, with the listed venue name, admin area and place id of each such Venue. Telling them SHALL NOT hold back the events or change the batch.

#### Scenario: Tour with places picked by relevance
- **WHEN** a batch creates 17 Venues and 16 of their places do not have the listed name
- **THEN** the admins are told once, about those 16 Venues, and the events are published

#### Scenario: Every place has the listed name
- **WHEN** every place a batch gives a Venue has the listed name
- **THEN** the admins are not told anything

#### Scenario: Venue already held the place
- **WHEN** the place picked for an event does not have the listed name and a Venue already holds it
- **THEN** the event uses that Venue and the admins are not told anything

#### Scenario: Batch fails after a Venue was created
- **WHEN** a batch creates a Venue with a place that does not have the listed name and then fails, and the Venue stays stored
- **THEN** the admins are told about that Venue
