## MODIFIED Requirements

### Requirement: Other notices are acknowledged

Notices that a charge completed, that a refund was applied, that a payout was reversed, or that the platform's own bank payout succeeded or failed, and notices of any other kind than a dispute, a fraud warning, a completed card authentication, a declined card or a plan subscription that was created, changed or ended, SHALL be acknowledged without effect.

#### Scenario: Refund confirmation

- **WHEN** a notice confirms a refund the platform issued
- **THEN** it is acknowledged and nothing changes

#### Scenario: Completed charge

- **WHEN** a notice reports that the charge of a fan's checkout or of a won lottery entry completed
- **THEN** it is acknowledged and nothing changes, because OrderUseCase.Issue already made the Order Paid with Order.Issue, which announced it

## ADDED Requirements

### Requirement: A notice is at most 1 MiB

The endpoint SHALL refuse a notice larger than 1 MiB with ResourceExhausted, before it checks the signature and without reading the rest of it.

#### Scenario: Notice too large

- **WHEN** a notice of 2 MiB arrives
- **THEN** it is refused with ResourceExhausted and nothing changes

#### Scenario: Ordinary notice

- **WHEN** an authentic notice of 30 KiB arrives
- **THEN** it is applied

### Requirement: A declined card is counted

On a notice that a card was declined for a payment, the endpoint SHALL find the User the payment belongs to and start LimitedActionUseCase.RecordDeclinedPayment for it, at most once per notice. A payment of no User, and a payment of a plan subscription other than its first one, such as a renewal, SHALL be acknowledged without effect.

#### Scenario: Card declined for a ticket

- **WHEN** a notice says that the card for a fan's CardAuthorization was declined
- **THEN** RecordDeclinedPayment starts for that fan and that payment

#### Scenario: Notice delivered twice

- **WHEN** the same notice is delivered twice
- **THEN** one PaymentAttempt is counted

#### Scenario: Renewal declined

- **WHEN** a notice says that the card for the renewal of a fan's Hall was declined
- **THEN** it is acknowledged and RecordDeclinedPayment does not start

#### Scenario: Payment of no User

- **WHEN** the notice names a payment that belongs to no User
- **THEN** it is acknowledged and nothing changes
