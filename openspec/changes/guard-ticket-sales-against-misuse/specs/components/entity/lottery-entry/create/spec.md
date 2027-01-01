## MODIFIED Requirements

### Requirement: Create refuses a bad authorization, event or sale

Create SHALL fail, storing nothing:
- with InvalidArgument when the new entry's Pending Order would not hold its card authorization (Order, "An entry's Order holds its card authorization");
- with FailedPrecondition when Event.IsEventOnSale reports false for the TicketStock's event, as for a 中止 (cancelled) concert or a deactivated Organizer;
- with FailedPrecondition when the sale or the TicketStock does not exist, or the sale's end time has passed at the moment the entry is stored.

#### Scenario: No card authorization
- **WHEN** Create is called without a card authorization
- **THEN** Create fails with InvalidArgument and stores nothing

#### Scenario: After the end time
- **WHEN** Create is called after the sale's end time
- **THEN** it fails with FailedPrecondition and stores nothing

#### Scenario: Unknown ticket stock
- **WHEN** the TicketStock does not exist
- **THEN** Create fails with FailedPrecondition and stores nothing

#### Scenario: Organizer deactivated after the card was authorized
- **WHEN** the Organizer of a PUBLISHED event is deactivated between AuthorizeCard and Create
- **THEN** Create fails with FailedPrecondition and stores nothing
