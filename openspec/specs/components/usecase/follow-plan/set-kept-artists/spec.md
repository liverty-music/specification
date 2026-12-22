# components/usecase/follow-plan/set-kept-artists Specification

## Purpose
FollowPlanUseCase.SetKeptArtists records which followed artists a paying fan wants to keep when the follow limit drops, at the end of the period or after a failed payment.

## Requirements

### Requirement: SetKeptArtists stores the picks among the fan's follows

SetKeptArtists SHALL read the fan's FollowPlan (FollowPlan.GetByUserID) and fail with FailedPrecondition when the fan has none or its tier is LiveHouse. It SHALL read the fan's Follows (Follow.ListByUser), drop every given artist the fan does not follow, and store the rest (FollowPlan.SetKeptArtists). A failure of any step SHALL be returned with its own code.

#### Scenario: Fan picks 30 of 45

- **WHEN** a fan at Hall who follows 45 artists picks 30 of them
- **THEN** the FollowPlan keeps those 30

#### Scenario: Pick no longer followed

- **WHEN** the fan picks 30 artists and has unfollowed one of them meanwhile
- **THEN** the FollowPlan keeps the other 29

#### Scenario: LiveHouse fan

- **WHEN** a fan at LiveHouse calls SetKeptArtists
- **THEN** it fails with FailedPrecondition and nothing is stored
