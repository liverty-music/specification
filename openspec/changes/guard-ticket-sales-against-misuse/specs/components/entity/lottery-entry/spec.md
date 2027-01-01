## ADDED Requirements

### Requirement: An entry can lose because the sale was stopped

The lost reason "sale stopped" SHALL mean that the event was no longer on sale at the draw although the concert was not cancelled, as after its Organizer was deactivated. The fan SHALL be told that the sale was stopped and that nothing was charged, and not that the concert is cancelled.

#### Scenario: Fan looks at the result

- **WHEN** a fan opens the result of an entry Lost with "sale stopped"
- **THEN** it says that the sale was stopped and that the card was not charged
