# components/entity/follow-plan/get-subscription Specification

## Purpose
Reads a subscription's current state from the payment provider, in FollowPlan terms.

## Requirements

### Requirement: GetSubscription reports the subscription as a FollowPlan

GetSubscription SHALL return, for the given provider subscription id, the fan's user id it carries, the provider customer id and the subscription's state: Pending while the first payment has not been made or after it lapsed; Active with its tier, period end time and next tier while it is paid; PaymentFailed with the same while the payment provider retries a failed renewal; Ended once it has ended.

#### Scenario: Paid subscription

- **WHEN** the subscription is paid at Arena until 2027-01-07
- **THEN** GetSubscription reports Active, tier Arena, period end time 2027-01-07 and no next tier

#### Scenario: Renewal failing

- **WHEN** the latest renewal charge failed and the payment provider is retrying it
- **THEN** GetSubscription reports PaymentFailed

#### Scenario: Not yet paid

- **WHEN** the fan has not completed the first payment
- **THEN** GetSubscription reports Pending

#### Scenario: Ended

- **WHEN** the subscription has ended
- **THEN** GetSubscription reports Ended

### Requirement: The next tier follows the scheduled change

The next tier SHALL be LiveHouse when the subscription is scheduled to end, the smaller tier when it is scheduled to move to one, and absent otherwise.

#### Scenario: Scheduled to end

- **WHEN** the subscription is paid at Hall and scheduled to end with the period
- **THEN** GetSubscription reports Active, tier Hall and next tier LiveHouse

### Requirement: A replaced price keeps its tier

A subscription on a price that a later price change replaced SHALL keep that price's tier.

#### Scenario: Subscription on a replaced price

- **WHEN** the subscription is paid on a former price of Hall
- **THEN** GetSubscription reports tier Hall

### Requirement: GetSubscription fails for no subscription or provider

GetSubscription SHALL fail with NotFound for an unknown subscription and for one that is not a follow plan subscription (it names no fan, or its price is no tier's), and with Unavailable when the payment provider cannot be reached.

#### Scenario: Not a follow plan subscription

- **WHEN** the subscription names no fan, or its price belongs to no tier
- **THEN** GetSubscription fails with NotFound

### Requirement: GetSubscription reports a charge that waits for the fan

While a charge waits for the fan's payment, GetSubscription SHALL also return the secret the fan's app completes that payment with: the charge of an upgrade (FollowPlan.ChangeSubscription), or the first payment of a Pending subscription that can still be made. It SHALL return none otherwise, also for a Pending subscription whose first payment has lapsed.

#### Scenario: First payment waiting

- **WHEN** a Hall subscription was started and the fan can still make the first payment
- **THEN** GetSubscription reports Pending and the payment secret

#### Scenario: First payment lapsed

- **WHEN** the first payment was not made in time and the subscription lapsed
- **THEN** GetSubscription reports Pending and no payment secret

#### Scenario: Upgrade waiting for payment

- **WHEN** a Hall subscription was changed to Arena and the charge waits for the fan
- **THEN** GetSubscription reports Active, tier Hall and the payment secret

#### Scenario: Upgrade paid

- **WHEN** the fan has paid the charge
- **THEN** GetSubscription reports Active, tier Arena and no payment secret
