## ADDED Requirements

### Requirement: The display name goes with the User

Delete SHALL remove the User's display name together with the User, and no other record SHALL still hold it.

#### Scenario: User with a display name
- **WHEN** Delete runs for a User with the display name `りん` who holds a Ticket
- **THEN** the Ticket and its Order remain, and nothing stored contains that User's display name
