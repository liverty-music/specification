## MODIFIED Requirements

### Requirement: A fan's Subscribe calls run one after the other

Subscribe SHALL run one after the other with the fan's other Subscribe calls and with a change of the fan's email at the payment provider, so a second Subscribe, such as a repeated tap, starts with the provider customer id the first one stored. Other changes of the FollowPlan MAY happen while it waits for the payment provider; Subscribe SHALL read the FollowPlan again just before it starts the subscription, and SHALL never overwrite such a change.

#### Scenario: Subscribe twice at once

- **WHEN** a fan with no FollowPlan sends Subscribe for Hall twice at the same time
- **THEN** one provider customer is created, and the second Subscribe starts with it

#### Scenario: Plan became active meanwhile

- **WHEN** a fan's first payment for Hall is completed while their second Subscribe waits for its turn
- **THEN** the second Subscribe fails with FailedPrecondition and starts nothing
