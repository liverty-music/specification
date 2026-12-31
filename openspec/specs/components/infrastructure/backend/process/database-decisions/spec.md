# components/infrastructure/backend/process/database-decisions Specification

## Purpose
How every backend process (an API server, the workflow worker or a job) keeps what it decided from the stored data true when it writes, and keeps the database free while it waits for another service.

## Requirements

### Requirement: A decision and its write take effect together

When a process decides a write from stored data, the data the decision depends on SHALL NOT change between the decision and the write, and all the writes of one decision SHALL be stored or none of them. A decision made before an answer of another service was awaited SHALL be checked again with the data as it is when the write is made.

#### Scenario: Process stops between two writes of one decision
- **WHEN** a process stops after the first of two writes that belong to one decision
- **THEN** neither is stored

#### Scenario: Data changed while another service answered
- **WHEN** a process read a record, asked another service about it, and the record was changed by an admin before the answer came
- **THEN** the answer does not overwrite the admin's change

### Requirement: No database change waits for the payment provider

A process SHALL NOT keep a database change open, or a stored record locked, while it asks the payment provider to change something, except for at most 30 seconds in two cases:
- FollowPlanUseCase.Subscribe starts a subscription, whose answer carries a payment secret that SHALL NOT be recorded;
- a fan's email address is given to their customer record, so that an older address never overwrites a newer one.

#### Scenario: Payment provider slow during a tier change
- **WHEN** the payment provider takes 20 seconds to answer the change of a fan's tier
- **THEN** the fan can follow an artist meanwhile without waiting for that answer

#### Scenario: Payment provider does not answer about an email address
- **WHEN** the payment provider does not answer while a fan's changed email address is given to their customer record
- **THEN** after 30 seconds the fan's record is free again, and the workflow step is tried again
