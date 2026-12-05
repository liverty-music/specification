## ADDED Requirements

### Requirement: An entry's Order holds its card authorization

An Order applied for through a LotteryEntry or a ResaleEntry SHALL have its card authorization when the entry is made, because the entry is paid by it. An entry whose Order has no card authorization SHALL be refused with InvalidArgument.

#### Scenario: Lottery entry with its card authorization

- **WHEN** a LotteryEntry is made for an Order that has its card authorization
- **THEN** the Order is valid for the entry

#### Scenario: Lottery entry without a card authorization

- **WHEN** a LotteryEntry is made for an Order with no card authorization
- **THEN** the entry is refused with InvalidArgument

#### Scenario: Resale entry without a card authorization

- **WHEN** a ResaleEntry is made for an Order with no card authorization
- **THEN** the entry is refused with InvalidArgument

### Requirement: A refund to record is complete

A refund to record on an Order SHALL have a reason, Cancellation or Dispute, an amount of at least 0, and, when a Settlement is given with it, the status the Settlement was read in, Held or Released. A refund that lacks any of these SHALL be refused with InvalidArgument.

#### Scenario: Complete refund

- **WHEN** a refund has the reason Cancellation, the amount 6000 yen and a Settlement read as Held
- **THEN** it is complete

#### Scenario: Reason missing

- **WHEN** a refund has no reason
- **THEN** it is refused with InvalidArgument

#### Scenario: Amount below zero

- **WHEN** a refund has the amount -1 yen
- **THEN** it is refused with InvalidArgument

#### Scenario: Settlement in another status

- **WHEN** a refund is given with a Settlement read as Reversed
- **THEN** it is refused with InvalidArgument

### Requirement: What recording a refund does by the Order's status

Recording a refund on an Order SHALL be decided, given whether the Order has an open or unsettled Dispute (Dispute, "Unsettled outcome"), by the Order's status:

- Paid: the refund is applied, except that a Cancellation without a provider refund ID SHALL be refused with FailedPrecondition while the Order has an open or unsettled Dispute, because the Dispute decides the money. A Cancellation with a provider refund ID is applied whatever the Disputes are, because its money already moved; a Dispute refund is applied whatever the Disputes are.
- Refunded: the refund is a repeat; the Order keeps its first refund's reason, amount, provider refund ID and refund time, and nothing is refused.
- Pending or Void: the refund SHALL be refused with FailedPrecondition, because the Order was never paid, so a refund recorded against it is an error, not a repeat.

#### Scenario: Refund on a Paid order

- **WHEN** a Cancellation with a provider refund ID is recorded on a Paid Order without Disputes
- **THEN** the refund is applied

#### Scenario: Disputed order with nothing refunded

- **WHEN** a Cancellation without a provider refund ID is recorded on a Paid Order that has an Open Dispute
- **THEN** it is refused with FailedPrecondition

#### Scenario: Disputed order already refunded at the provider

- **WHEN** a Cancellation with a provider refund ID is recorded on a Paid Order that has an Open Dispute
- **THEN** the refund is applied

#### Scenario: Order already refunded

- **WHEN** a refund with another amount is recorded on a Refunded Order
- **THEN** it is a repeat and the Order keeps its first refund

#### Scenario: Order never paid

- **WHEN** a refund is recorded on a Pending or Void Order
- **THEN** it is refused with FailedPrecondition
