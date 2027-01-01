# Order

## Purpose

An Order is one fan account's application for tickets of one TicketStock and, once its payment is captured, the purchase record: the ticket count, the referral code, the card authorization, the payment provider's ID for the captured payment, the amount and its own status. It is created Pending when the fan applies through a LotteryEntry, a Checkout or a ResaleEntry, becomes Paid when the payment is captured and its Tickets are issued, or Void when it will never become Paid. Void Orders hold no tickets. One Order covers all tickets of its application.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | the order's identity | required, assigned on creation |
| user | the account that applied for the tickets | required |
| ticket stock | the TicketStock the tickets are of | required |
| ticket count | tickets applied for, a companion group | required; 1 to the per-account limit of the stock's event |
| referral code | the ReferralCode of the link the fan came from | optional; set at creation, never changed |
| card authorization | the CardAuthorization on the fan's card for the amount | absent until the fan authorizes their card; set once |
| payment provider | which of the platform's payment providers holds the payment | required |
| provider payment ID | the payment provider's ID for the captured payment | absent until Paid; 1-255 characters, opaque |
| provider payment method ID | the payment provider's ID for the payment method used | optional, at most 255 characters, opaque |
| card brand | card brand shown to the user | optional, at most 40 characters |
| card last four | last four card digits shown to the user | optional, exactly 4 digits or empty |
| status | lifecycle | Pending, Paid, Refunded or Void |
| amount | total to pay: the seat type's price times the ticket count, in the currency's smallest unit (whole yen) | required, greater than 0; fixed at creation |
| currency | ISO 4217 currency of the amount | required, 3 uppercase letters |
| pay time | when the payment was captured and the Order became Paid | absent until Paid |
| refund reason | why the Order was refunded: Cancellation (the event was cancelled, 中止) or Dispute (the card issuer returned the money) | present exactly when Refunded |
| refund amount | what the platform refunded to the user's card, in the currency's smallest unit: for a Cancellation, the price of the Tickets still Issued less what settled partial disputes already returned; for a Dispute, 0 after a chargeback and the amount of the platform's refund for an accepted inquiry; 0 when every Ticket was resold | present exactly when Refunded; at least 0 |
| provider refund ID | the payment provider's ID for the refund issued to the user | present only for a refund the platform made (refund amount above 0): a Cancellation, or an accepted inquiry |
| refund time | when the Order was refunded | present exactly when Refunded |

Events announced about it:

| event | announced by | carries |
|-------|--------------|---------|
| Order.Paid | Order.Issue | the Order in status Paid |
| Order.Refunded | Order.CommitRefund | the Order in status Refunded, with its refund |

```mermaid
erDiagram
  User ||--o{ Order : "applies"
  TicketStock ||--o{ Order : "is ordered through"
  Order ||--o| LotteryEntry : "is entered as"
  Order ||--o| ResaleEntry : "is applied for as"
  Order ||--o| Checkout : "is checked out as"
  Order |o--o| CardAuthorization : "is paid by"
  Order ||--o{ Ticket : "issues"
  Order ||--o| Settlement : "is paid out by"
  Order ||--o{ ResaleListing : "is refunded through"
```

```mermaid
stateDiagram-v2
  [*] --> Pending
  Pending --> Paid
  Pending --> Void
  Paid --> Refunded
  Void --> [*]
  Refunded --> [*]
```

## Requirements

### Requirement: No card data is stored

An Order SHALL hold only the payment provider's IDs for the payment and the display facets card brand and card last four; it SHALL NOT hold the card number, security code or expiry. Card last four SHALL be exactly 4 digits or empty.

#### Scenario: Display facets only

- **WHEN** an Order is created from a card payment
- **THEN** it records the card brand and the last four digits, and no card number, security code or expiry

#### Scenario: Malformed last four

- **WHEN** card last four is "12a4" or "123"
- **THEN** the Order is invalid

### Requirement: Amount and currency

The amount SHALL be greater than 0 and the currency SHALL be a 3-letter uppercase ISO 4217 code.

#### Scenario: Non-positive amount

- **WHEN** the amount is 0
- **THEN** the Order is invalid

#### Scenario: Yen order

- **WHEN** the amount is 16000 and the currency is JPY
- **THEN** the amount and currency are valid

### Requirement: Refundable only while Paid

An Order SHALL be refundable only while its status is Paid.

#### Scenario: Paid order

- **WHEN** the status is Paid
- **THEN** the Order is refundable

#### Scenario: Refunded order

- **WHEN** the status is Refunded
- **THEN** the Order is not refundable

### Requirement: An Order has exactly one source

An Order SHALL be applied for through exactly one source: one LotteryEntry, one Checkout or one ResaleEntry that names it. An Order that two sources name, or that none names, SHALL be invalid.

#### Scenario: Order from a checkout

- **WHEN** a Checkout names an Order and no LotteryEntry or ResaleEntry does
- **THEN** its source is valid

#### Scenario: Order from a won lottery entry

- **WHEN** a LotteryEntry names an Order and no Checkout or ResaleEntry does
- **THEN** its source is valid

#### Scenario: Order from a resale entry

- **WHEN** a ResaleEntry names an Order and no LotteryEntry or Checkout does
- **THEN** its source is valid

#### Scenario: Two sources

- **WHEN** a LotteryEntry and a ResaleEntry name the same Order
- **THEN** the Order is invalid

### Requirement: A new Order is Pending

An Order SHALL be created Pending when a fan applies for tickets, before any payment, with its amount fixed at its seat type's amount for its ticket count. A Pending Order SHALL have no provider payment ID and no pay time.

#### Scenario: New order
- **WHEN** a fan applies for 2 tickets of a TicketStock whose seat type is priced 8000 yen
- **THEN** the Order is Pending, its amount is 16000 yen and it has no provider payment ID, pay time or provider refund ID

### Requirement: Ticket count fits the event

An Order's ticket count SHALL be at least 1 and at most the per-account limit of its TicketStock's event.

#### Scenario: Count within the limit
- **WHEN** the event's per-account limit is 4 and the ticket count is 2
- **THEN** the count is valid

#### Scenario: Zero tickets
- **WHEN** the ticket count is 0
- **THEN** the count is invalid

#### Scenario: Count over the limit
- **WHEN** the event's per-account limit is 4 and the ticket count is 5
- **THEN** the count is invalid

### Requirement: Paid only with a captured payment

An Order SHALL be Paid only with its card authorization, its provider payment ID and its pay time.

#### Scenario: Paid order
- **WHEN** an Order has a card authorization, a provider payment ID and a pay time
- **THEN** it can be Paid

#### Scenario: Paid without a payment
- **WHEN** an Order has no provider payment ID
- **THEN** it cannot be Paid

### Requirement: Void only from Pending

An Order SHALL become Void only from Pending, when its source ends without it ever becoming Paid. An Order whose charge was refunded because a ResaleListing allocated to its ResaleEntry was cancelled before its Tickets were issued is Void too; it records neither that charge nor that refund.

#### Scenario: Pending order
- **WHEN** the status is Pending
- **THEN** the Order can become Void

#### Scenario: Paid order
- **WHEN** the status is Paid
- **THEN** the Order cannot become Void

### Requirement: An Order leaves with its Event only when ended

An Order SHALL be removable together with the Event it admits to only when it is Void or Refunded. A Pending or Paid Order SHALL NOT be removed with its Event.

#### Scenario: Void order
- **WHEN** the status is Void
- **THEN** the Order can be removed with its Event

#### Scenario: Refunded order
- **WHEN** the status is Refunded
- **THEN** the Order can be removed with its Event

#### Scenario: Paid order
- **WHEN** the status is Paid
- **THEN** the Order cannot be removed with its Event

#### Scenario: Pending order
- **WHEN** the status is Pending
- **THEN** the Order cannot be removed with its Event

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

Recording a refund on an Order SHALL be decided by the Order's status. On a Paid Order the refund is applied, except that a Cancellation without a provider refund ID SHALL be refused with FailedPrecondition while the Order has an open or unsettled Dispute (Dispute, "Unsettled outcome"), because the Dispute decides the money. A Cancellation with a provider refund ID is applied whatever the Disputes are, because its money already moved; a Dispute refund is applied whatever the Disputes are.

#### Scenario: Refund on a Paid order

- **WHEN** a Cancellation with a provider refund ID is recorded on a Paid Order without Disputes
- **THEN** the refund is applied

#### Scenario: Disputed order with nothing refunded

- **WHEN** a Cancellation without a provider refund ID is recorded on a Paid Order that has an Open Dispute
- **THEN** it is refused with FailedPrecondition

#### Scenario: Disputed order already refunded at the provider

- **WHEN** a Cancellation with a provider refund ID is recorded on a Paid Order that has an Open Dispute
- **THEN** the refund is applied

### Requirement: Recording a refund on an Order that is not Paid

Recording a refund on an Order that is not Paid SHALL be decided by the Order's status, whatever its Disputes are:

- Refunded: the refund is a repeat; the Order keeps its first refund's reason, amount, provider refund ID and refund time, and nothing is refused.
- Pending or Void: the refund SHALL be refused with FailedPrecondition, because the Order was never paid, so a refund recorded against it is an error, not a repeat.

#### Scenario: Order already refunded

- **WHEN** a refund with another amount is recorded on a Refunded Order
- **THEN** it is a repeat and the Order keeps its first refund

#### Scenario: Order never paid

- **WHEN** a refund is recorded on a Pending or Void Order
- **THEN** it is refused with FailedPrecondition
