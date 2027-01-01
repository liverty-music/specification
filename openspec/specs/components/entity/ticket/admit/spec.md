# components/entity/ticket/admit Specification

## Purpose
Admits one Ticket through a Scanner at a given time, at most once, together with its Admission, and reports why when it cannot.

## Requirements

### Requirement: Admit sets the admit time once

Admit SHALL take a Ticket, a Scanner and a time. When the Ticket is admissible, Admit SHALL set its admit time to the given time, store an Admission naming the Ticket, the Scanner and the time, and report Admitted. Checking, setting and recording SHALL be one indivisible step, so that an admitted Ticket always has its Admission and of any number of concurrent Admit calls for the same Ticket exactly one reports Admitted.

#### Scenario: First admission

- **WHEN** an Issued Ticket with no admit time is admitted through `受付1` at 18:32
- **THEN** its admit time is 18:32, an Admission with `受付1` and 18:32 is stored, and Admit reports Admitted

#### Scenario: Concurrent admissions

- **WHEN** two Admit calls for the same admissible Ticket run at the same time
- **THEN** exactly one reports Admitted and the other reports AlreadyAdmitted

### Requirement: Admit changes nothing for a Ticket it cannot admit

When the Ticket is not admissible, Admit SHALL change nothing and report why ("Admit reports why a Ticket is not admissible"). Admit SHALL fail with NotFound when no Ticket has the id.

#### Scenario: Second admission

- **WHEN** a Ticket admitted at 18:32 is admitted again at 18:40
- **THEN** its admit time stays 18:32 and Admit reports AlreadyAdmitted with 18:32

#### Scenario: Voided ticket

- **WHEN** a Voided Ticket with no admit time is admitted
- **THEN** nothing changes and Admit reports Voided

#### Scenario: Unknown ticket

- **WHEN** no Ticket has the id
- **THEN** Admit fails with NotFound

### Requirement: An admission is announced with the change

When Admit reports Admitted, it SHALL announce the Ticket as admitted (Ticket.Admitted), carrying it with its admit time, together with the admit time and the Admission: all are stored or none is. When Admit reports AlreadyAdmitted, Voided or BeingSold, it SHALL announce nothing. When the announcement cannot be recorded, Admit SHALL fail with Unavailable, the Ticket SHALL keep no admit time and no Admission SHALL be stored.

#### Scenario: First admission announced

- **WHEN** an Issued Ticket with no admit time is admitted at 18:32
- **THEN** one admission is announced, carrying the Ticket with admit time 18:32

#### Scenario: Second admission

- **WHEN** a Ticket admitted at 18:32 is admitted again at 18:40
- **THEN** Admit reports AlreadyAdmitted and nothing is announced

#### Scenario: Voided ticket

- **WHEN** a Voided Ticket with no admit time is admitted
- **THEN** Admit reports Voided and nothing is announced

#### Scenario: Announcement cannot be recorded

- **WHEN** an admissible Ticket is admitted and the announcement cannot be recorded
- **THEN** Admit fails with Unavailable, the Ticket has no admit time and no Admission is stored

#### Scenario: Ticket being sold

- **WHEN** Admit reports BeingSold
- **THEN** nothing is announced

### Requirement: Admit reports why a Ticket is not admissible

For a Ticket that is not admissible, Admit SHALL change nothing and report AlreadyAdmitted with the existing admit time when the Ticket has one; Voided when it is Voided and has no admit time; and BeingSold when it is Issued, has no admit time and one of its ResaleListings is being sold.

#### Scenario: Ticket being sold

- **WHEN** an Issued Ticket with no admit time, whose listing is allocated to a Won ResaleEntry, is admitted
- **THEN** nothing changes and Admit reports BeingSold
