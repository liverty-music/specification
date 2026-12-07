## ADDED Requirements

### Requirement: A plan subscription notice is synced

On a notice that a fan's plan subscription was created, changed or ended, the endpoint SHALL run FollowPlanUseCase.Sync for the provider subscription id the notice names, and SHALL answer with Internal when Sync fails, so the notice is delivered again. A notice whose subscription is not a plan subscription SHALL be acknowledged without effect.

#### Scenario: First month paid

- **WHEN** a notice reports that a fan's Hall subscription became paid
- **THEN** FollowPlanUseCase.Sync runs for it and the fan's FollowPlan is at Hall

#### Scenario: Sync fails

- **WHEN** Sync fails for a subscription notice
- **THEN** the endpoint answers with Internal and the notice is not counted as applied

## MODIFIED Requirements

### Requirement: Other notices are acknowledged

Notices that a charge completed, that a refund was applied, that a payout was reversed, or that the platform's own bank payout succeeded or failed, and notices of any other kind than a dispute, a completed card authentication or a plan subscription that was created, changed or ended, SHALL be acknowledged without effect.

#### Scenario: Refund confirmation

- **WHEN** a notice confirms a refund the platform issued
- **THEN** it is acknowledged and nothing changes

#### Scenario: Completed charge

- **WHEN** a notice reports that the charge of a fan's checkout or of a won lottery entry completed
- **THEN** it is acknowledged and nothing changes, because OrderUseCase.Issue already made the Order Paid with Order.Issue, which announced it
