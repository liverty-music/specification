# components/usecase/follow-plan/stop-renewal Specification

## Purpose
FollowPlanUseCase.StopRenewal keeps a plan from being charged again after its cardholder disputed a payment or the card issuer warned that it is fraudulent. The fan keeps the paid period, because a warning can be wrong and ending the plan at once would remove follows for good. An admin decides about a refund.

## ADDED Requirements

### Requirement: StopRenewal ends the plan with its period

Given a provider payment id and the id of the dispute or warning, StopRenewal SHALL find the subscription (FollowPlan.GetSubscriptionIDByPayment) and change it to LiveHouse as SetTier does, at the end of the current period, then run Sync. It SHALL do so at most once per dispute or warning. A payment that belongs to no plan SHALL change nothing and succeed, and so SHALL a subscription that has ended. It SHALL return once the change is started.

#### Scenario: Disputed payment of a plan

- **WHEN** StopRenewal runs for the payment of an Arena plan with 20 days left
- **THEN** the FollowPlan stays at Arena with next tier LiveHouse, no follow is removed, and nothing is charged at the end of the period

#### Scenario: Fan chose to continue

- **WHEN** the fan withdrew the scheduled end and the same dispute is reported again
- **THEN** the plan is not changed again

#### Scenario: Payment of no plan

- **WHEN** the payment belongs to no plan subscription
- **THEN** StopRenewal succeeds and nothing changes

#### Scenario: Provider unreachable

- **WHEN** the payment provider cannot be reached to find the subscription
- **THEN** StopRenewal fails with Unavailable

### Requirement: An admin is told of a disputed plan payment

When StopRenewal found the subscription the payment was made for, one that has already ended included, an admin SHALL be alerted with the provider subscription id, the provider payment id and whether it is a dispute or a fraud warning, because the answer to the dispute and a refund are the admin's to make at the payment provider.

#### Scenario: Fraud warning on a plan payment

- **WHEN** StopRenewal runs for a fraud warning on the payment of a Hall plan
- **THEN** an admin is alerted with the subscription, the payment and that it is a fraud warning

#### Scenario: Dispute after the plan ended

- **WHEN** StopRenewal runs for a dispute on the last payment of a plan that has ended
- **THEN** an admin is alerted with the subscription and the payment, and the fan's FollowPlan does not change
