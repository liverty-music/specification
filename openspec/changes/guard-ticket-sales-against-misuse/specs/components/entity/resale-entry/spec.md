## ADDED Requirements

### Requirement: A resale entry can lose because the sale was stopped

The lost reason "sale stopped" SHALL mean that the event was no longer on sale at the draw although the concert was not cancelled, as after its Organizer was deactivated. The fan SHALL be told that resale was stopped and that nothing was charged, and not that the concert is cancelled.

#### Scenario: Fan is told

- **WHEN** a resale entry is Lost with "sale stopped"
- **THEN** the Notification says that resale for the concert was stopped and that the card was not charged
