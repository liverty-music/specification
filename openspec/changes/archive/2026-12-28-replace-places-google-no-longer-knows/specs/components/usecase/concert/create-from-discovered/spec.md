## ADDED Requirements

### Requirement: Admins are told of places that may be wrong

When a batch gave a new or stored Venue (Venue.Create, Venue.BackfillPlaceID) a place that does not have the listed name (Venue.SelectPlace), CreateFromDiscovered SHALL tell the admins within 10 minutes after the batch, whether it completed or failed: once for the batch, with the number of such Venues and as many of their listed venue names as fit whole in 1,000 characters. The log SHALL hold each one's listed venue name, admin area and place id. The batch itself SHALL NOT change.

#### Scenario: Tour with places picked by relevance
- **WHEN** a batch creates 17 Venues and 16 of their places do not have the listed name
- **THEN** the admins are told once that there are 16, with their listed venue names as far as they fit in 1,000 characters, the log holds all 16 with admin area and place id, and the events are published

#### Scenario: Stored Venue given a place picked by relevance
- **WHEN** a batch finds a stored Venue without a place id by its listed venue name and gives it a place that does not have the listed name
- **THEN** the admins are told about that Venue

#### Scenario: Every place has the listed name
- **WHEN** every place a batch gives a Venue has the listed name
- **THEN** the admins are not told anything

#### Scenario: Venue already held the place
- **WHEN** the place picked for an event does not have the listed name and a Venue already holds it
- **THEN** the event uses that Venue and the admins are not told anything

#### Scenario: Batch fails after a Venue was created
- **WHEN** a batch creates a Venue with a place that does not have the listed name and then fails, and the Venue stays stored
- **THEN** the admins are told about that Venue
