## ADDED Requirements

### Requirement: The checks and the change take effect together

What SetWindow checked about the sale, its Events and their other sales SHALL still hold when the window is stored: SetWindow runs one after the other with every other change of the same Series, of its Events and of its sales by an Organizer.

#### Scenario: Moved while another sale is created
- **WHEN** a sale's window is moved to 1 to 10 December while a new sale from 5 to 15 December is created for the same event
- **THEN** one of the two is stored and the other fails with FailedPrecondition
