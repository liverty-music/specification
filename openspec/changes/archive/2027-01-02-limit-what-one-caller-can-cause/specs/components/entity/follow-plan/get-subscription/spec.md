## MODIFIED Requirements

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
