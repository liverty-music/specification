## ADDED Requirements

### Requirement: The screen says a paid plan ends without a refund

When the fan's plan is HALL or ARENA, the screen SHALL state, with the other statements before the delete control, that deleting the account ends the plan at once and that the rest of the paid period is not refunded. A fan at LIVE HOUSE SHALL NOT see this statement. When the plan cannot be read, the screen SHALL still offer deletion and SHALL state that a paid plan, if the fan has one, ends at once without a refund.

#### Scenario: ARENA fan

- **WHEN** an ARENA fan with no blocker opens the withdrawal screen
- **THEN** it states that the ARENA plan ends at once and the rest of the period is not refunded

#### Scenario: Plan cannot be read

- **WHEN** the fan's plan cannot be read
- **THEN** the screen offers deletion and states that a paid plan ends at once and the rest of the period is not refunded

#### Scenario: LIVE HOUSE fan

- **WHEN** a LIVE HOUSE fan opens the withdrawal screen
- **THEN** no statement about a plan is shown
