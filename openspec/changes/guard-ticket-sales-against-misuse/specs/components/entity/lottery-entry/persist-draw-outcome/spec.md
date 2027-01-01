## MODIFIED Requirements

### Requirement: Draw outcome is recorded together

PersistDrawOutcome SHALL take a sale and, for each TicketStock of the sale's events, the stock's Entered entries of the sale in their draw order. It SHALL set every entry admitted under "Entries are admitted in draw order as tickets remain" Won and every other given entry Lost, each with its draw position, and make every Lost entry's Order Void, all together or not at all. The lost reason is "not drawn", or "sale stopped" for an event named as not on sale.

#### Scenario: Outcome recorded
- **WHEN** PersistDrawOutcome is called with the ordered entries of two TicketStocks of a sale
- **THEN** the admitted entries are Won, the others are Lost with the lost reason "not drawn" and their Orders Void, each carries its draw position, and the sale is drawn

#### Scenario: Failure leaves nothing recorded
- **WHEN** recording any part of the outcome fails
- **THEN** no entry state, lost reason, Order status or draw position is changed

### Requirement: Entries are admitted in draw order as tickets remain

Except for an event named as not on sale, PersistDrawOutcome SHALL walk each stock's Entered entries of the sale in their draw order once and admit each entry whose ticket count fits the stock's remaining count at the time it records, deducting its whole count; an entry that does not fit SHALL be Lost and the walk SHALL continue.

#### Scenario: Empty draw
- **WHEN** PersistDrawOutcome is called with no entries
- **THEN** no entry changes

#### Scenario: Tickets taken since the order was fixed
- **WHEN** a stock had 4 remaining tickets when its entries for 2, 2 and 3 tickets were ordered, and 2 of its tickets were taken before the outcome is recorded
- **THEN** only the first 2-ticket entry in draw order is Won, and the stock's sold count never exceeds its quantity

## ADDED Requirements

### Requirement: No entry is admitted for an event that is not on sale

For the TicketStocks of an event that the caller names as not on sale, PersistDrawOutcome SHALL admit no entry and make every given Entered entry Lost with the lost reason "sale stopped" and its Order Void, whatever tickets remain. Their sold counts SHALL NOT change.

#### Scenario: Tickets remain

- **WHEN** a stock with 100 remaining tickets has 40 entries and its event is named as not on sale
- **THEN** all 40 are Lost with "sale stopped" and the stock still has 100 remaining tickets
