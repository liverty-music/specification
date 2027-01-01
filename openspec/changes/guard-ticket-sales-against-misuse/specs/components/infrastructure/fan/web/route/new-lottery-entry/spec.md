## ADDED Requirements

### Requirement: A failed load offers to try again

When the entry form cannot be loaded because the concert, the sale or the seat type does not exist, the screen SHALL say so. When loading fails for any other reason, it SHALL say that it could not be loaded and offer an action to try again.

#### Scenario: Network failure

- **WHEN** loading the entry form fails with Unavailable
- **THEN** the screen says it could not be loaded and offers to try again, and trying again loads it

#### Scenario: Unknown concert

- **WHEN** loading the entry form fails with NotFound
- **THEN** the screen says that it was not found and offers no action to try again

