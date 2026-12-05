## ADDED Requirements

### Requirement: A spent request limit fails

SearchPlace SHALL fail with ResourceExhausted when the catalog refuses the search because a limit on requests is spent.

#### Scenario: Request limit spent
- **WHEN** the catalog refuses the search because the request limit is spent
- **THEN** SearchPlace fails with ResourceExhausted
