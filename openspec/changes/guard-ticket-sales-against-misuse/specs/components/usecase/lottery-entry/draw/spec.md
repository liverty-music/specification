## ADDED Requirements

### Requirement: Draw lets nobody win an event that is not on sale

When Event.IsEventOnSale reports false for an event of the sale because its Organizer is deactivated, Draw SHALL let no entry for that event win: LotteryEntry.PersistDrawOutcome records each of them Lost with the lost reason "sale stopped" and its Order Void, so no card is charged and the card authorizations are given back.

#### Scenario: Organizer deactivated before the draw

- **WHEN** 40 fans entered, the Organizer is deactivated and the draw is due
- **THEN** all 40 entries are Lost with the lost reason "sale stopped" and no card is charged
