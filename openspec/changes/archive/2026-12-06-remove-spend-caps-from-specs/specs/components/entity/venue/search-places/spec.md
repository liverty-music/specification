## ADDED Requirements

### Requirement: A spent request limit fails

SearchPlaces SHALL fail with ResourceExhausted when the catalog refuses the search because a limit on requests is spent.

#### Scenario: Request limit spent

- **WHEN** the catalog refuses the search because the request limit is spent
- **THEN** SearchPlaces fails with ResourceExhausted
