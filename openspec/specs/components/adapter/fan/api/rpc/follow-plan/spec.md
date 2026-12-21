# components/adapter/fan/api/rpc/follow-plan Specification

## Purpose
The fan-facing follow plan service boundary: who may read and change a follow plan, and what the boundary itself checks before FollowPlanUseCase runs.

## Requirements

### Requirement: Every follow plan call acts for the signed-in caller

Get, Subscribe, PreviewTier, SetTier, SetKeptArtists and OpenBillingPage SHALL act only for the signed-in caller, resolved to their stored User (User.GetByProviderUserID) before the usecase runs; no call accepts another fan. They SHALL fail with Unauthenticated when the caller is not signed in, and with NotFound when the caller has no account.

#### Scenario: Signed-in fan reads the plan

- **WHEN** a signed-in fan with an account calls Get
- **THEN** FollowPlanUseCase.Get runs for that fan

#### Scenario: Guest

- **WHEN** the caller is not authenticated
- **THEN** the call fails with Unauthenticated and no usecase runs

### Requirement: Follow plan requests are validated at the boundary

Subscribe, PreviewTier and SetTier SHALL fail with InvalidArgument when no tier, or an undefined one, is given; Subscribe and PreviewTier also for LiveHouse. SetKeptArtists SHALL fail with InvalidArgument when more than 100 artists, or an artist id that is not a valid id, is given. No usecase runs for an invalid request.

#### Scenario: Subscribe to the free tier

- **WHEN** Subscribe is called with LiveHouse
- **THEN** it fails with InvalidArgument

#### Scenario: Too many picks

- **WHEN** SetKeptArtists is called with 101 artists
- **THEN** it fails with InvalidArgument and nothing is stored

### Requirement: The fan never sees provider ids

Responses SHALL carry the FollowPlan's tier, status, next tier, period end time and kept artist ids, and SHALL NOT carry its provider customer id or provider subscription id. Subscribe SHALL return only the payment secret; OpenBillingPage only the billing page link.

#### Scenario: Paying fan reads the plan

- **WHEN** a fan at Hall calls Get
- **THEN** the response has tier Hall and its period end time, and no provider id
