## ADDED Requirements

### Requirement: The checks and the store take effect together

What Create checked about the Series, its Events, their TicketStocks and their other sales SHALL still hold when the sale is stored: Create runs one after the other with every other change of the same Series, of its Events and of its sales by an Organizer.

#### Scenario: Create button pressed twice
- **WHEN** two Creates with the same window for the same event run at the same moment
- **THEN** one sale is stored and the other Create fails with FailedPrecondition

#### Scenario: Start time changed at the same moment
- **WHEN** the owner changes the start time of a PUBLISHED Event while a sale for it is created
- **THEN** either the sale is judged against the new start time, or the sale is stored and the change of the start time fails with FailedPrecondition
