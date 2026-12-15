## REMOVED Requirements

### Requirement: An Organizer's sale names events, a discovered sale none
**Reason**: A discovered sale now names the events its pages say it is for, so screens and notifications can tell which dates of a tour a sale covers. Replaced by "The events a sale is for".
**Migration**: None. A discovered sale stored before this change names no event, which the new rule reads as being for every event of its Series.

## ADDED Requirements

### Requirement: The events a sale is for

An Organizer's sale SHALL name at least one event, each an event of its Series: the events it sells. It SHALL sell every TicketStock of those events and SHALL have no find time. A discovered sale SHALL name the events of its Series its pages say it is for, or no event when its pages do not say; it SHALL sell no TicketStock, SHALL have a find time and SHALL have the verification requirement None. A sale SHALL be for an event when it names that event, or when it is a discovered sale of the event's Series that names no event. No sale SHALL name an event of another Series.

#### Scenario: Organizer's presale
- **WHEN** a sale belongs to a Series owned by an Organizer and names two of its events
- **THEN** it is the Organizer's sale, it is for those two events and sells every TicketStock of them

#### Scenario: Discovered sale for two dates of a tour
- **WHEN** a sale belongs to a Series that has no Organizer and names its Miyagi and Kanagawa events out of five
- **THEN** it is a discovered sale for those two events only and sells no TicketStock

#### Scenario: Discovered sale naming no event
- **WHEN** a discovered sale of a Series with five events names no event
- **THEN** the sale is valid and is for all five events, and for an event added to the Series later

#### Scenario: Organizer's sale without an event
- **WHEN** a sale of a Series with an Organizer names no event
- **THEN** the sale is invalid

#### Scenario: Event of another Series
- **WHEN** an Organizer's sale or a discovered sale names an event of another Series
- **THEN** the sale is invalid
