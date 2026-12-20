# components/usecase/follow-plan/preview-tier Specification

## Purpose
FollowPlanUseCase.PreviewTier prices moving a paying fan to a bigger tier, so the fan sees what is charged now and at the next renewal before confirming.

## Requirements

### Requirement: PreviewTier quotes an upgrade for a paying fan

PreviewTier SHALL read the fan's FollowPlan (FollowPlan.GetByUserID) and fail with FailedPrecondition when the fan has none or its tier is LiveHouse. It SHALL then read the subscription (FollowPlan.GetSubscription), failing with NotFound when it has ended, and with FailedPrecondition when it is not paid yet or the requested tier is not bigger than the tier the payment provider holds. Otherwise it SHALL return the quote of FollowPlan.PreviewSubscriptionChange for the current time, with that time as its quote time. A failure of the preview SHALL be returned with its own code. PreviewTier changes nothing.

#### Scenario: Hall fan prices Arena

- **WHEN** a fan at Hall calls PreviewTier with Arena
- **THEN** the quote has the charge amount, the next charge amount, the next charge time and the time it was computed for

#### Scenario: Smaller tier

- **WHEN** a fan at Arena calls PreviewTier with Hall
- **THEN** PreviewTier fails with FailedPrecondition

#### Scenario: LiveHouse fan

- **WHEN** a fan at LiveHouse calls PreviewTier with Arena
- **THEN** PreviewTier fails with FailedPrecondition
