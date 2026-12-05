## ADDED Requirements

### Requirement: Accepted while Open or a Contested inquiry

A Dispute SHALL be acceptable while it is Open, an inquiry or a chargeback, or while it is a Contested inquiry, whose payment the platform can still refund. An Accepted Dispute SHALL need nothing more: accepting it again is a repeat, not a refusal. A Contested chargeback, a Won Dispute and a Lost Dispute SHALL be refused acceptance with FailedPrecondition.

#### Scenario: Open chargeback

- **WHEN** a Dispute is an Open chargeback
- **THEN** it is acceptable

#### Scenario: Contested inquiry

- **WHEN** a Dispute is a Contested inquiry
- **THEN** it is acceptable

#### Scenario: Already accepted

- **WHEN** a Dispute is Accepted
- **THEN** accepting it again is a repeat

#### Scenario: Contested chargeback

- **WHEN** a Dispute is a Contested chargeback
- **THEN** acceptance is refused with FailedPrecondition

#### Scenario: Lost

- **WHEN** a Dispute is Lost
- **THEN** acceptance is refused with FailedPrecondition

### Requirement: Takes evidence only while Open

A Dispute SHALL take evidence only while it is Open. A Contested Dispute SHALL need nothing more: submitting evidence again is a repeat, not a refusal. An Accepted, Won or Lost Dispute SHALL be refused evidence with FailedPrecondition.

#### Scenario: Open dispute

- **WHEN** a Dispute is Open
- **THEN** it takes evidence

#### Scenario: Already contested

- **WHEN** a Dispute is Contested
- **THEN** submitting evidence again is a repeat

#### Scenario: Closed dispute

- **WHEN** a Dispute is Accepted, Won or Lost
- **THEN** evidence is refused with FailedPrecondition

### Requirement: Settled by a refund of its Order

A refund recorded on an Order SHALL settle a given Dispute, given that Order, as follows: a Dispute of another Order SHALL be refused with NotFound; a Dispute already settled (Lost or Accepted with a settle time) SHALL keep its settle time, a repeat and not a refusal; an unsettled Dispute (Lost or Accepted without a settle time) SHALL be settled at the refund time; an Open, Contested or Won Dispute SHALL be refused with FailedPrecondition, because it has no money outcome to apply.

#### Scenario: Lost dispute of the order

- **WHEN** a refund of an Order is recorded for its Lost Dispute without a settle time
- **THEN** the Dispute is settled at the refund time

#### Scenario: Already settled

- **WHEN** a refund of an Order is recorded for its Accepted Dispute that has a settle time
- **THEN** the Dispute keeps its settle time

#### Scenario: Dispute of another order

- **WHEN** a refund of an Order is recorded for a Dispute of another Order
- **THEN** it is refused with NotFound

#### Scenario: Dispute still open

- **WHEN** a refund of an Order is recorded for its Open Dispute
- **THEN** it is refused with FailedPrecondition
