# Spec Delta

## ADDED Requirements

### Requirement: Upsert announces a change of the plan

When the tier, the status or the next tier Upsert stores differs from the fan's stored FollowPlan, a new FollowPlan counting as stored when there is none, Upsert SHALL announce the FollowPlan as it is stored now (FollowPlan.Changed), together with the store or not at all. When none of the three differs, it SHALL announce nothing. When the announcement cannot be recorded, Upsert SHALL fail with Unavailable and store nothing.

#### Scenario: First paid plan is announced

- **WHEN** Upsert stores Hall for a fan with no FollowPlan
- **THEN** one plan change is announced for the fan, carrying the FollowPlan at Hall

#### Scenario: Scheduled end is announced

- **WHEN** Upsert stores next tier LiveHouse on a FollowPlan at Hall that had no next tier
- **THEN** one plan change is announced, carrying the FollowPlan at Hall with next tier LiveHouse

#### Scenario: Failed payment is announced

- **WHEN** Upsert stores the status PaymentFailed on an Active FollowPlan at Arena
- **THEN** one plan change is announced, carrying the FollowPlan at Arena with status PaymentFailed

#### Scenario: Renewal announces nothing

- **WHEN** Upsert stores a later period end time and nothing else changes
- **THEN** nothing is announced

#### Scenario: First customer id announces nothing

- **WHEN** Upsert stores a provider customer id at LiveHouse for a fan with no FollowPlan
- **THEN** nothing is announced

#### Scenario: Plan change cannot be recorded

- **WHEN** Upsert stores Hall for a fan at LiveHouse and the announcement cannot be recorded
- **THEN** Upsert fails with Unavailable and the fan stays at LiveHouse
