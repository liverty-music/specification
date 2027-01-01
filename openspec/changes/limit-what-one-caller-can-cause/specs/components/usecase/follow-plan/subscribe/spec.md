## ADDED Requirements

### Requirement: Subscribe counts as a payment attempt

Before it starts a subscription, Subscribe SHALL record a PaymentAttempt for the fan (LimitedAction.Record) with the limit of 20 in 24 hours, which every way of starting a payment shares and a declined card counts towards. When it does not fit, Subscribe SHALL fail with ResourceExhausted and start nothing. A call refused for another reason SHALL record nothing.

#### Scenario: Limit used up

- **WHEN** a fan on LiveHouse has 20 PaymentAttempts in the last 24 hours and subscribes to Hall
- **THEN** Subscribe fails with ResourceExhausted and no subscription is started

#### Scenario: Already paying

- **WHEN** a fan at Hall calls Subscribe and is refused
- **THEN** no PaymentAttempt is recorded
