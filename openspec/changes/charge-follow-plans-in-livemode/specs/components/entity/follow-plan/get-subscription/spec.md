# Spec Delta

## ADDED Requirements

### Requirement: GetSubscription reports a charge that waits for the fan

While the charge of an upgrade waits for the fan's payment (FollowPlan.ChangeSubscription), GetSubscription SHALL also return the secret the fan's app completes that payment with. It SHALL return none otherwise.

#### Scenario: Upgrade waiting for payment

- **WHEN** a Hall subscription was changed to Arena and the charge waits for the fan
- **THEN** GetSubscription reports Active, tier Hall and the payment secret

#### Scenario: Upgrade paid

- **WHEN** the fan has paid the charge
- **THEN** GetSubscription reports Active, tier Arena and no payment secret
