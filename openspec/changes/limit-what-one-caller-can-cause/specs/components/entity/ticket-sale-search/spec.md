## ADDED Requirements

### Requirement: A try is kept apart from a successful search

A TicketSaleSearch SHALL have a try time, when a search for the series was last begun, and a search time only once a search succeeded. A series without a search time was never searched. A try SHALL NOT make a series count as searched.

#### Scenario: Only failed tries

- **WHEN** every search for a series failed, the last one yesterday
- **THEN** its try time is yesterday, it has no search time and counts as never searched
