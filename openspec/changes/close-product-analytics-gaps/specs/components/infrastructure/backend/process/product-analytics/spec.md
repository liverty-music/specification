# Spec Delta

## ADDED Requirements

### Requirement: A change of a fan's plan is recorded

When a fan's FollowPlan changes (FollowPlan.Changed), product analytics SHALL record one event of that fan with the tier, the status and, when one is scheduled, the next tier, at the time of the change. The event SHALL carry no amount and no id of the payment provider.

#### Scenario: Fan starts to pay

- **WHEN** a fan's FollowPlan changes from LiveHouse to Hall
- **THEN** product analytics records one plan change of that fan at Hall with status Active and no next tier

#### Scenario: Fan stops the renewal

- **WHEN** a fan at Hall stops the renewal
- **THEN** product analytics records one plan change at Hall with next tier LiveHouse, and another at LiveHouse when the plan has ended

#### Scenario: Same change delivered twice

- **WHEN** the announcement of one plan change is delivered twice
- **THEN** product analytics holds one event for it
