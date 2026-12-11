# components/usecase/follow-plan/set-tier Specification

## Purpose
FollowPlanUseCase.SetTier moves a paying fan to another tier: a bigger one at once, a smaller one or LiveHouse at the end of the paid period, or back to the current tier to withdraw a scheduled change. It brings the FollowPlan up to date with FollowPlanUseCase.Sync before answering, so the fan's app sees the result at once.

## Requirements

### Requirement: SetTier changes a paid subscription

SetTier SHALL read the fan's FollowPlan (FollowPlan.GetByUserID) and fail with FailedPrecondition when the fan has none or its tier is LiveHouse, because a LiveHouse fan pays through Subscribe. Otherwise it SHALL read the subscription (FollowPlan.GetSubscription), failing with NotFound when it has ended and with FailedPrecondition when it is not paid yet, and change it (FollowPlan.ChangeSubscription) from the tier the payment provider holds, which the FollowPlan follows only after Sync, to the requested one, then run Sync for the subscription, and succeed. A quote time MAY be given, the one of the quote the fan confirmed, and is passed to ChangeSubscription; for a change to a bigger tier SetTier SHALL fail with Aborted, changing nothing, when it is in the future or more than an hour old, because the time decides the amount charged and a later one would charge less. Other changes charge nothing and ignore it. A failure of the change SHALL be returned with its own code: FailedPrecondition when the charge for a bigger tier is declined or needs the fan to confirm it. When the change succeeded and Sync fails, SetTier SHALL still succeed, because the change is made; the payment provider's next notice about the subscription runs Sync again.

#### Scenario: Upgrade

- **WHEN** a fan at Hall calls SetTier with Arena
- **THEN** the subscription moves to Arena at once, and when SetTier answers, the fan's FollowPlan is at Arena

#### Scenario: Downgrade

- **WHEN** a fan at Arena calls SetTier with LiveHouse
- **THEN** the subscription is scheduled to end with the period, and when SetTier answers, the fan's FollowPlan is at Arena with next tier LiveHouse

#### Scenario: LiveHouse fan

- **WHEN** a fan at LiveHouse calls SetTier with Hall
- **THEN** SetTier fails with FailedPrecondition and nothing is changed

#### Scenario: Quote time in the future

- **WHEN** a fan at Hall calls SetTier with Arena and a quote time later than now
- **THEN** SetTier fails with Aborted and the fan stays at Hall

#### Scenario: Old quote

- **WHEN** a fan at Hall calls SetTier with Arena and a quote time from two hours ago
- **THEN** SetTier fails with Aborted and the fan stays at Hall

#### Scenario: Card declined on upgrade

- **WHEN** a fan at Hall calls SetTier with Arena and the card is declined
- **THEN** SetTier fails with FailedPrecondition and the fan stays at Hall
