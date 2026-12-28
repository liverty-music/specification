# components/entity/rejected-scan Specification

## Purpose
A RejectedScan is the permanent note that a scan at the venue, or one Ticket in it, was refused: why, through which Scanner and when. RejectedScans are never changed or removed. Unlike an Admission, losing one is acceptable, so they are stored apart from the Ticket.

| attribute | meaning | constraint |
|-----------|---------|------------|
| event | the event of the Scanner that scanned | required |
| scanner | the Scanner that scanned | required |
| ticket | the Ticket the refusal is about | required, except absent when the reason is Forged |
| reason | why it was refused | required: Forged, Expired, OtherEvent, Voided, AlreadyAdmitted or BeingSold (the Ticket's ResaleListing is being sold, so another fan has priority) |
| scan time | when the scan was decided | required |

```mermaid
erDiagram
  Scanner ||--o{ RejectedScan : "refuses"
  Ticket |o--o{ RejectedScan : "is refused in"
```

## Requirements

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
