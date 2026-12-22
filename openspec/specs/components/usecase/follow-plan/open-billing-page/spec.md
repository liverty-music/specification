# components/usecase/follow-plan/open-billing-page Specification

## Purpose
FollowPlanUseCase.OpenBillingPage gives a fan who has paid a link to the payment provider's billing page, to update the card or read receipts.

## Requirements

### Requirement: OpenBillingPage returns the fan's billing page link

OpenBillingPage SHALL read the fan's FollowPlan (FollowPlan.GetByUserID) and fail with FailedPrecondition when the fan has none or it has no provider customer id. Otherwise it SHALL return a billing page link for that customer that leads back to the Plan screen (FollowPlan.CreateBillingPageLink). A failure of either step SHALL be returned with its own code.

#### Scenario: Paying fan

- **WHEN** a fan at Hall calls OpenBillingPage
- **THEN** a billing page link for the fan's customer record is returned

#### Scenario: Fan who never paid

- **WHEN** a fan with no FollowPlan calls OpenBillingPage
- **THEN** it fails with FailedPrecondition
