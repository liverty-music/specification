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

### Requirement: Subscribe waits at most 8 seconds for the payment provider

Once its checks have passed, Subscribe SHALL start the subscription, store the provider customer id and set the email address in the background, and SHALL wait at most 8 seconds for that, because the fan's app gives up after 10. When it takes longer, Subscribe SHALL fail with Unavailable while the background work goes on, and a repeated Subscribe SHALL continue with the same subscription.

#### Scenario: Payment provider answers late

- **WHEN** the payment provider takes 20 seconds to start the subscription, and the fan sends Subscribe again after that
- **THEN** the first Subscribe fails with Unavailable after 8 seconds, and the second returns the payment secret of the same subscription

### Requirement: Subscribe returns only a secret that can still be paid

After the background work has ended, Subscribe SHALL read the subscription (FollowPlan.GetSubscription) and return its payment secret. When the subscription no longer waits for a payment, Subscribe SHALL fail with FailedPrecondition.

#### Scenario: Paid in the meantime

- **WHEN** the fan makes the first payment in another tab before Subscribe reads the subscription
- **THEN** Subscribe fails with FailedPrecondition and returns no payment secret
