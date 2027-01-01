## ADDED Requirements

### Requirement: A draw of an event that is not on sale ends every candidate as losing

When the event of a TicketStock is PUBLISHED and Event.IsEventOnSale reports false for it at a draw, because its Organizer is deactivated, Draw SHALL allocate nothing and end every candidate as losing with the lost reason "sale stopped".

#### Scenario: Organizer deactivated

- **WHEN** at 12:00 a stock has Entered entries and free listings and its Organizer was deactivated at 11:00
- **THEN** every entry is Lost with "sale stopped", its Order Void and its card authorization released, and no listing is allocated
