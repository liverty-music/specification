## Purpose

RecordTry stores that a search for published ticket sales is about to be made for the given series, so a series whose search keeps failing does not stay first in line.

## ADDED Requirements

### Requirement: RecordTry sets the try time of every given series

RecordTry SHALL set the try time of each given series to the given time, creating the series' TicketSaleSearch without a search time when it has none, and SHALL leave an existing search time as it is. Either every given series is recorded or none is. It SHALL fail with FailedPrecondition when a series does not exist.

#### Scenario: First try

- **WHEN** RecordTry is called for a series with no TicketSaleSearch
- **THEN** one is created with the try time and without a search time

#### Scenario: Series searched before

- **WHEN** RecordTry is called for a series searched 20 days ago
- **THEN** its try time is the given time and its search time is unchanged

#### Scenario: Unknown series

- **WHEN** one of two given series does not exist
- **THEN** it fails with FailedPrecondition and records neither
