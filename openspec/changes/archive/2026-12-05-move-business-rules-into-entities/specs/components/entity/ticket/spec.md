## ADDED Requirements

### Requirement: Listable for resale

A Ticket SHALL be listable for resale, given whether its Order has an open or unsettled Dispute (Dispute, "Unsettled outcome"), only when its Order has no such Dispute, its status is Issued and it has no admit time. A Ticket that is not listable SHALL be refused a listing with FailedPrecondition: a resale would refund the fan from the same payment a Dispute is claiming back, a Voided Ticket admits no one, and an admitted Ticket has been used.

#### Scenario: Issued and not admitted

- **WHEN** a Ticket is Issued, has no admit time and its Order's only Dispute is Won
- **THEN** it is listable

#### Scenario: Voided ticket not listable

- **WHEN** a Ticket is Voided
- **THEN** a listing is refused with FailedPrecondition

#### Scenario: Admitted

- **WHEN** a Ticket is Issued and was admitted at 18:32
- **THEN** a listing is refused with FailedPrecondition

#### Scenario: Payment disputed

- **WHEN** a Ticket is Issued and not admitted, and its Order has an Open Dispute
- **THEN** a listing is refused with FailedPrecondition
