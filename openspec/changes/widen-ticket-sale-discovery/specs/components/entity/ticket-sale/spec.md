## REMOVED Requirements

### Requirement: An Organizer's sale names events, a discovered sale none
**Reason**: A discovered sale now names the events its pages say it is for, so screens and notifications can tell which dates of a tour a sale covers, and a discovered sale that is for every event of its Series says so with the series-wide attribute instead of naming nothing. Replaced by "The events a sale is for".
**Migration**: Every discovered sale stored before this change is made series-wide, because none of them named an event and each was read as a sale for every event of its Series.

## ADDED Requirements

### Requirement: The events a sale is for

An Organizer's sale SHALL name at least one event, each an event of its Series: the events it sells. It SHALL sell every TicketStock of those events, SHALL have no find time and SHALL NOT be series-wide. A discovered sale SHALL either name the events of its Series its pages say it is for, or be series-wide, which says the pages do not say which events it is for and so it is for every event of its Series; it SHALL NOT be both. A discovered sale SHALL sell no TicketStock, SHALL have a find time and SHALL have the verification requirement None. A sale SHALL be for an event when it names that event, or when it is series-wide and the event belongs to its Series. A discovered sale that names no event and is not series-wide, which is what deleting or merging away all the events it named leaves, SHALL be for no event. Naming or not naming an event SHALL NOT change whether a sale is series-wide: deleting or merging an event never makes a sale series-wide. No sale SHALL name an event of another Series.

#### Scenario: Organizer's presale
- **WHEN** a sale belongs to a Series owned by an Organizer and names two of its events
- **THEN** it is the Organizer's sale, it is for those two events and sells every TicketStock of them

#### Scenario: Discovered sale for two dates of a tour
- **WHEN** a sale belongs to a Series that has no Organizer and names its Miyagi and Kanagawa events out of five
- **THEN** it is a discovered sale for those two events only and sells no TicketStock

#### Scenario: Series-wide discovered sale
- **WHEN** a discovered sale of a Series with five events is series-wide
- **THEN** the sale is valid and is for all five events, and for an event added to the Series later

#### Scenario: Discovered sale that is both
- **WHEN** a discovered sale names an event and is series-wide
- **THEN** the sale is invalid

#### Scenario: Discovered sale left for no event
- **WHEN** the only event a discovered sale named is deleted and the sale is not series-wide
- **THEN** the sale is for no event and is not for the other events of its Series

#### Scenario: Organizer's sale without an event
- **WHEN** a sale of a Series with an Organizer names no event
- **THEN** the sale is invalid

#### Scenario: Organizer's sale that is series-wide
- **WHEN** a sale of a Series with an Organizer is series-wide
- **THEN** the sale is invalid

#### Scenario: Event of another Series
- **WHEN** an Organizer's sale or a discovered sale names an event of another Series
- **THEN** the sale is invalid
