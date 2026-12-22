# components/usecase/follow-plan/get Specification

## Purpose
FollowPlanUseCase.Get returns the FollowPlan a fan holds, so the fan's app can show the fan's tier, its limit, a failed payment and a scheduled change.

## Requirements

### Requirement: Get returns the fan's FollowPlan or a new one

Get SHALL return the fan's FollowPlan (FollowPlan.GetByUserID). When the fan has none, it SHALL return a new FollowPlan, at LiveHouse, without storing it. Any other failure of the read SHALL be returned with its own code.

#### Scenario: Paying fan

- **WHEN** a fan whose FollowPlan is at Hall calls Get
- **THEN** the FollowPlan at Hall is returned

#### Scenario: Fan who never paid

- **WHEN** a fan with no FollowPlan calls Get
- **THEN** a FollowPlan at LiveHouse, status Active, is returned and nothing is stored

#### Scenario: Store unavailable

- **WHEN** the FollowPlan cannot be read because the store is unavailable
- **THEN** Get fails with Unavailable
