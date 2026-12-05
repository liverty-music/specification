## MODIFIED Requirements

### Requirement: A sale without a known start or end is skipped

UpsertDiscovered SHALL store nothing for a discovered sale whose start time or end time is unknown, which is not storable (TicketSale, "A discovered sale is stored only with a start and an end time"), and SHALL return Skipped with no id and no error.

#### Scenario: Unknown start
- **WHEN** UpsertDiscovered receives a discovered sale with no start time
- **THEN** nothing is stored and UpsertDiscovered returns Skipped without an error

#### Scenario: First-come sale until sold out
- **WHEN** UpsertDiscovered receives a discovered FirstCome sale with no end time
- **THEN** nothing is stored and UpsertDiscovered returns Skipped without an error
