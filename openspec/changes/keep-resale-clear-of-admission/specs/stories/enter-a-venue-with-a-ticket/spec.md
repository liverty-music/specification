## ADDED Requirements

### Requirement: A ticket being resold waits for the sale

A ticket that another fan won in official resale (公式リセール) SHALL be refused while that fan's payment is being completed. Staff SHALL see that the ticket is being resold and scan it again after a while: it is admitted when the sale ended without a charge, and refused as no longer valid when the sale was completed.

#### Scenario: Sale ends without a charge
- **WHEN** a ticket was refused as being resold and the winning fan could not be charged
- **THEN** the next scan admits the ticket

#### Scenario: Sale completed
- **WHEN** a ticket was refused as being resold and the winning fan was charged
- **THEN** the next scan shows NG, ticket no longer valid
