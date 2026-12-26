## MODIFIED Requirements

### Requirement: Every event belongs to one series

An Event in the catalog SHALL belong to exactly one Series, and an EventDraft to exactly one first-party Series, which may be another than the Event's own until it is published. The Events of a first-party Series are the Events that belong to it and the Events whose EventDraft belongs to it. A Series' title and source page SHALL be shared by all its Events.

#### Scenario: Tour with three stops
- **WHEN** a tour has three stops on different dates and venues
- **THEN** one Series holds the title and source page, and each stop is an Event of that Series

#### Scenario: Discovered event being prepared
- **WHEN** an Event of the discovered Series D has an EventDraft of the Organizer's Series S
- **THEN** fans see it under D's title, and S's Organizer sees it among the Events of S
