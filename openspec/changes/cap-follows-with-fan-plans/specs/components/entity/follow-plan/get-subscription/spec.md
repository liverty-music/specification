## Purpose

Reads a subscription's current state from the payment provider, in FollowPlan terms.

## ADDED Requirements

### Requirement: GetSubscription reports the subscription as a FollowPlan

GetSubscription SHALL return, for the given provider subscription id, the fan's user id it carries, the provider customer id and the subscription's state: Pending while the first payment has not been made or after it lapsed; Active with its tier, period end time and next tier while it is paid; PaymentFailed with the same while the payment provider retries a failed renewal; Ended once it has ended. The next tier SHALL be LiveHouse when the subscription is scheduled to end, the smaller tier when it is scheduled to move to one, and absent otherwise. It SHALL fail with NotFound for an unknown subscription and with Unavailable when the payment provider cannot be reached.

#### Scenario: Paid subscription

- **WHEN** the subscription is paid at Arena until 2027-01-07
- **THEN** GetSubscription reports Active, tier Arena, period end time 2027-01-07 and no next tier

#### Scenario: Scheduled to end

- **WHEN** the subscription is paid at Hall and scheduled to end with the period
- **THEN** GetSubscription reports Active, tier Hall and next tier LiveHouse

#### Scenario: Renewal failing

- **WHEN** the latest renewal charge failed and the payment provider is retrying it
- **THEN** GetSubscription reports PaymentFailed

#### Scenario: Not yet paid

- **WHEN** the fan has not completed the first payment
- **THEN** GetSubscription reports Pending

#### Scenario: Ended

- **WHEN** the subscription has ended
- **THEN** GetSubscription reports Ended
