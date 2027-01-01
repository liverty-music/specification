## ADDED Requirements

### Requirement: AuthorizeCard counts as a payment attempt

Before it opens a card authorization, AuthorizeCard SHALL record a PaymentAttempt for the fan (LimitedAction.Record) with the limit of 20 in 24 hours, which every way of starting a payment shares and a declined card counts towards. When it does not fit, AuthorizeCard SHALL fail with ResourceExhausted and open nothing. A call refused for another reason SHALL record nothing.

#### Scenario: Limit used up

- **WHEN** a fan has 20 PaymentAttempts in the last 24 hours and authorizes a card for a lottery entry
- **THEN** AuthorizeCard fails with ResourceExhausted and no card authorization is opened

#### Scenario: Call refused for another reason

- **WHEN** AuthorizeCard fails because the fan's email is not verified
- **THEN** no PaymentAttempt is recorded
