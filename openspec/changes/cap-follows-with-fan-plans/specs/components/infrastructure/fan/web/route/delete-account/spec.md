## ADDED Requirements

### Requirement: The screen says a paid plan ends without a refund

When the fan's plan is HALL or ARENA, the screen SHALL state, with the other statements before the delete control, that deleting the account ends the plan at once and that the rest of the paid period is not refunded. A fan at LIVE HOUSE SHALL NOT see this statement.

#### Scenario: ARENA fan

- **WHEN** an ARENA fan with no blocker opens the withdrawal screen
- **THEN** it states that the ARENA plan ends at once and the rest of the period is not refunded

#### Scenario: LIVE HOUSE fan

- **WHEN** a LIVE HOUSE fan opens the withdrawal screen
- **THEN** no statement about a plan is shown
