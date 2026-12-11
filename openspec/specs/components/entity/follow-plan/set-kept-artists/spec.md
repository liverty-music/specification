# components/entity/follow-plan/set-kept-artists Specification

## Purpose
Replaces the artists a fan chose to keep when the follow limit drops.

## Requirements

### Requirement: SetKeptArtists replaces the picks

SetKeptArtists SHALL replace the kept artist ids of the fan's FollowPlan with the given ids, from zero to 100, and change nothing else. An empty list clears the picks. It SHALL fail with NotFound when the fan has no FollowPlan, and with InvalidArgument, changing nothing, when more than 100 ids are given.

#### Scenario: Fan picks 30 artists

- **WHEN** SetKeptArtists is called with 30 artist ids for a fan whose FollowPlan keeps 12
- **THEN** the FollowPlan keeps exactly the 30 given artists

#### Scenario: Picks cleared

- **WHEN** SetKeptArtists is called with no ids
- **THEN** the FollowPlan keeps no artists

#### Scenario: Fan without a FollowPlan

- **WHEN** the fan has no FollowPlan
- **THEN** SetKeptArtists fails with NotFound
