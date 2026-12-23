## MODIFIED Requirements

### Requirement: Deletion waits for what is in progress

A fan with a ticket for an upcoming concert, a listed resale, a lottery or resale entry awaiting its draw or a purchase being paid SHALL see it on the withdrawal screen and SHALL NOT be able to delete their account until it is finished.

#### Scenario: Ticket for next week

- **WHEN** a fan holding a ticket for a concert next week opens the withdrawal screen
- **THEN** the screen shows the ticket as a blocker and offers no way to delete the account

#### Scenario: After the concert

- **WHEN** the same fan opens the withdrawal screen the day after the concert
- **THEN** the screen offers to delete the account
