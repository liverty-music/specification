# components/entity/follow-plan/upsert Specification

## Purpose
Stores a fan's FollowPlan as the payment provider last reported it, creating it when the fan has none.

## Requirements

### Requirement: Upsert replaces the provider-reported attributes and keeps the picks

Upsert SHALL store, for the given fan, the tier, status, next tier, period end time, provider customer id and provider subscription id it is given, creating the fan's FollowPlan when none exists. It SHALL leave the kept artist ids of an existing FollowPlan unchanged, and a created FollowPlan has none. It SHALL fail with FailedPrecondition, storing nothing, when the fan does not exist, and with AlreadyExists when the provider subscription id is stored for another fan.

#### Scenario: First paid plan

- **WHEN** Upsert is called at Hall for a fan with no FollowPlan
- **THEN** a FollowPlan at Hall is stored with no kept artists

#### Scenario: Picks survive an update

- **WHEN** the fan's FollowPlan at Arena keeps 40 picked artists and Upsert sets next tier Hall
- **THEN** the FollowPlan has next tier Hall and still keeps the 40 picks

#### Scenario: Unknown fan

- **WHEN** the fan does not exist
- **THEN** Upsert fails with FailedPrecondition and nothing is stored
