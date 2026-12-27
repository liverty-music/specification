## MODIFIED Requirements

### Requirement: Each presented ticket admitted exactly once

For a genuine, fresh code for the Scanner's event whose Tickets are all the user's own, Admit SHALL decide each presented Ticket independently, so a group can be partly admitted. Admit SHALL call Ticket.Admit with the Scanner and the current time: a Ticket reported Admitted is admitted; one reported AlreadyAdmitted is rejected with reason AlreadyAdmitted, together with its admit time and the Scanner number read with Admission.GetByTicket, or the admit time alone when that read fails; one reported Voided is rejected with reason Voided.

#### Scenario: Group of three admitted

- **WHEN** an AdmissionCode presenting 3 admissible Tickets is scanned
- **THEN** all 3 are admitted

#### Scenario: Same code at two entrances

- **WHEN** the same AdmissionCode is scanned through `受付1` and `受付2` at the same time
- **THEN** each Ticket is admitted through exactly one of them and rejected with reason AlreadyAdmitted through the other

#### Scenario: Already used earlier

- **WHEN** a Ticket admitted at 18:32 through `受付1` is presented again
- **THEN** it is rejected with reason AlreadyAdmitted, 18:32 and `受付1`

#### Scenario: Refunded ticket

- **WHEN** an AdmissionCode presents a Ticket that was Voided by a refund
- **THEN** the Ticket is rejected with reason Voided

## ADDED Requirements

### Requirement: A presented ticket being sold is rejected until the sale ends

When Ticket.Admit reports a presented Ticket BeingSold, Admit SHALL reject that Ticket with reason BeingSold and decide the others as usual. A later scan SHALL admit it once the sale has ended without a charge.

#### Scenario: Ticket being sold

- **WHEN** an AdmissionCode presents 2 Tickets, one of which has a listing being sold
- **THEN** the other Ticket is admitted and that one is rejected with reason BeingSold

#### Scenario: Sale ended without a charge

- **WHEN** a Ticket rejected with reason BeingSold is scanned again after the ResaleEntry its listing was allocated to became Lost
- **THEN** it is admitted
