## MODIFIED Requirements

### Requirement: A fan's Subscribe calls run one after the other

Subscribe SHALL run one after the other with the fan's other Subscribe calls and with a change of the fan's email at the payment provider, so a second Subscribe, such as a repeated tap, starts with the provider customer id the first one stored. Other changes of the FollowPlan MAY happen while it waits for the payment provider; Subscribe SHALL read the FollowPlan again just before it starts the subscription, and SHALL never overwrite such a change.

#### Scenario: Subscribe twice at once

- **WHEN** a fan with no FollowPlan sends Subscribe for Hall twice at the same time
- **THEN** one provider customer is created, and the second Subscribe starts with it

#### Scenario: Plan became active meanwhile

- **WHEN** a fan's first payment for Hall is completed while their second Subscribe waits for its turn
- **THEN** the second Subscribe fails with FailedPrecondition and starts nothing

## ADDED Requirements

### Requirement: Subscribe counts as a payment attempt

Before it starts a subscription, Subscribe SHALL record a PaymentAttempt for the fan (LimitedAction.Record) with the limit of 20 in 24 hours, which every way of starting a payment shares and a declined card counts towards. When it does not fit, Subscribe SHALL fail with ResourceExhausted and start nothing. A call refused for another reason SHALL record nothing.

#### Scenario: Limit used up

- **WHEN** a fan on LiveHouse has 20 PaymentAttempts in the last 24 hours and subscribes to Hall
- **THEN** Subscribe fails with ResourceExhausted and no subscription is started

#### Scenario: Already paying

- **WHEN** a fan at Hall calls Subscribe and is refused
- **THEN** no PaymentAttempt is recorded
