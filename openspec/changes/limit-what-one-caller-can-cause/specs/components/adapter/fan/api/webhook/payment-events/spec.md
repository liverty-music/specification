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

On a notice that a card was declined for a payment, the endpoint SHALL find the User the payment belongs to and start LimitedActionUseCase.RecordDeclinedPayment for it, at most once per notice. A payment of no User SHALL be acknowledged without effect.

#### Scenario: Card declined for a ticket

- **WHEN** a notice says that the card for a fan's CardAuthorization was declined
- **THEN** RecordDeclinedPayment starts for that fan and that payment

#### Scenario: Notice delivered twice

- **WHEN** the same notice is delivered twice
- **THEN** one PaymentAttempt is counted

#### Scenario: Payment of no User

- **WHEN** the notice names a payment that belongs to no User
- **THEN** it is acknowledged and nothing changes
