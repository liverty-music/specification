## ADDED Requirements

### Requirement: No entry is admitted for an event that is not on sale

For the TicketStocks of an event that the caller names as not on sale, PersistDrawOutcome SHALL admit no entry and make every given Entered entry Lost with the lost reason "sale stopped" and its Order Void, whatever tickets remain. Their sold counts SHALL NOT change.

#### Scenario: Tickets remain

- **WHEN** a stock with 100 remaining tickets has 40 entries and its event is named as not on sale
- **THEN** all 40 are Lost with "sale stopped" and the stock still has 100 remaining tickets
