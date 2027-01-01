# Spec Delta

## MODIFIED Requirements

### Requirement: Delete when the database cannot answer

Delete SHALL fail with Unavailable when the removal cannot be started, or when its state cannot be read. When only a free database connection is missing, Delete SHALL instead read the state again until the 5 seconds end, and then answer as for a removal that has not ended. A started removal goes on in every case, so a later Delete fails with NotFound once that removal has removed the User.

#### Scenario: Busy database during the wait

- **WHEN** the removal has started and no database connection becomes free to read its state within the 5 seconds
- **THEN** Delete succeeds and the removal goes on

#### Scenario: Unreachable database during the wait

- **WHEN** the removal has started and the database refuses connections while Delete waits
- **THEN** Delete fails with Unavailable
