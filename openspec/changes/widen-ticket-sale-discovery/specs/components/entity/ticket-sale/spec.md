## REMOVED Requirements

### Requirement: An Organizer's sale names events, a discovered sale none
**Reason**: A discovered sale now names the events its pages say it is for, so screens and notifications can tell which dates of a tour a sale covers. Replaced by "Every sale names the events it is for".
**Migration**: Each discovered sale stored before this change is given every event of its Series by this change's data migration.

## ADDED Requirements

### Requirement: Every sale names the events it is for

Every TicketSale SHALL name at least one event, each an event of its Series. A TicketSale of a Series that has an Organizer SHALL be that Organizer's sale: the events it names are the events it sells, it SHALL sell every TicketStock of those events, and it SHALL have no find time. A TicketSale of a Series without an Organizer SHALL be a discovered sale: the events it names are the events its pages say it is for, it SHALL sell no TicketStock, it SHALL have a find time and it SHALL have the verification requirement None.

#### Scenario: Organizer's presale
- **WHEN** a sale belongs to a Series owned by an Organizer and names two of its events
- **THEN** it is the Organizer's sale and sells every TicketStock of those two events

#### Scenario: Discovered sale for two dates of a tour
- **WHEN** a sale belongs to a Series that has no Organizer and names its Miyagi and Kanagawa events out of five
- **THEN** it is a discovered sale for those two events and sells no TicketStock

#### Scenario: Discovered sale naming no event
- **WHEN** a sale of a Series without an Organizer names no event
- **THEN** the sale is invalid

#### Scenario: Organizer's sale without an event
- **WHEN** a sale of a Series with an Organizer names no event
- **THEN** the sale is invalid

#### Scenario: Event of another Series
- **WHEN** an Organizer's sale or a discovered sale names an event of another Series
- **THEN** the sale is invalid
