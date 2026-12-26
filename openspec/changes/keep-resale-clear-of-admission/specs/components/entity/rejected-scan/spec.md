## MODIFIED Requirements

### Requirement: A ticket is named exactly when the code could be trusted

A RejectedScan with reason Forged SHALL name no Ticket, because a forged or unreadable code proves nothing about the Tickets it lists. A RejectedScan with any other reason SHALL name a Ticket: the code's signature verified, so the Tickets it presents are known.

#### Scenario: Forged scan

- **WHEN** a RejectedScan has reason Forged and no Ticket
- **THEN** it is valid

#### Scenario: Expired code

- **WHEN** a RejectedScan has reason Expired and names a Ticket presented by the code
- **THEN** it is valid

#### Scenario: Forged scan naming a ticket

- **WHEN** a RejectedScan has reason Forged and names a Ticket
- **THEN** it is invalid

#### Scenario: Ticket being sold

- **WHEN** a RejectedScan has reason BeingSold and names the Ticket whose listing is being sold
- **THEN** it is valid
