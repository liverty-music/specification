## Purpose

FollowPlanUseCase.SetTier moves a paying fan to another tier: a bigger one at once, a smaller one or LiveHouse at the end of the paid period, or back to the current tier to withdraw a scheduled change. The FollowPlan follows when the payment provider reports the change (FollowPlanUseCase.Sync).

## ADDED Requirements

### Requirement: SetTier changes a paid subscription

SetTier SHALL read the fan's FollowPlan (FollowPlan.GetByUserID) and fail with FailedPrecondition when the fan has none or its tier is LiveHouse, because a LiveHouse fan pays through Subscribe. Otherwise it SHALL change the subscription (FollowPlan.ChangeSubscription) from the FollowPlan's tier to the requested one and succeed without changing the FollowPlan itself. A failure of either step SHALL be returned with its own code: FailedPrecondition when the charge for a bigger tier is declined or needs the fan to confirm it.

#### Scenario: Upgrade

- **WHEN** a fan at Hall calls SetTier with Arena
- **THEN** the subscription moves to Arena at once and SetTier succeeds

#### Scenario: Downgrade

- **WHEN** a fan at Arena calls SetTier with LiveHouse
- **THEN** the subscription is scheduled to end with the period and the FollowPlan is unchanged until the payment provider reports it

#### Scenario: LiveHouse fan

- **WHEN** a fan at LiveHouse calls SetTier with Hall
- **THEN** SetTier fails with FailedPrecondition and nothing is changed

#### Scenario: Card declined on upgrade

- **WHEN** a fan at Hall calls SetTier with Arena and the card is declined
- **THEN** SetTier fails with FailedPrecondition and the fan stays at Hall
