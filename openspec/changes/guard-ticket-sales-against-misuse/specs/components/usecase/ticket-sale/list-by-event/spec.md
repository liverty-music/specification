## MODIFIED Requirements

### Requirement: No sale and no stock without a sale or a published event

ListByEvent SHALL return no sale and no TicketStock when no Organizer's sale names the event, and also when Event.IsEventOnSale reports false for the event, as for a 中止 (cancelled) concert or a deactivated Organizer.

#### Scenario: Concert cancelled
- **WHEN** the event's concert was cancelled
- **THEN** no sale and no TicketStock are returned

#### Scenario: Event without a sale
- **WHEN** no TicketSale names the event
- **THEN** no sale and no TicketStock are returned

#### Scenario: Discovered sale naming the event
- **WHEN** a discovered sale names the event and no Organizer's sale does
- **THEN** no sale and no TicketStock are returned

#### Scenario: Organizer deactivated
- **WHEN** the Organizer of a PUBLISHED event was deactivated and anyone looks at the event
- **THEN** no sale and no TicketStock are returned
