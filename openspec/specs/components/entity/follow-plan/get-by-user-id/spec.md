# components/entity/follow-plan/get-by-user-id Specification

## Purpose
Reads the FollowPlan a fan holds. A fan who never paid has none, and callers treat that as a new FollowPlan on LiveHouse.

## Requirements

### Requirement: GetByUserID returns the fan's FollowPlan

GetByUserID SHALL return the stored FollowPlan of the given fan with all its attributes, and SHALL fail with NotFound when the fan has none.

#### Scenario: Fan with a FollowPlan

- **WHEN** the fan's FollowPlan is stored at Hall
- **THEN** GetByUserID returns it at Hall with its period end time

#### Scenario: Fan without a FollowPlan

- **WHEN** the fan has no stored FollowPlan
- **THEN** GetByUserID fails with NotFound
