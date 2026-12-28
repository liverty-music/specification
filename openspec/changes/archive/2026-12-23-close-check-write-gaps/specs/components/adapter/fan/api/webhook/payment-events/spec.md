## MODIFIED Requirements

### Requirement: A completed card authentication confirms the entry

On a notice that a card authorization became Authorized, the endpoint SHALL find the card authorization with CardAuthorization.GetByProviderCardAuthorizationID using the notice's provider card authorization ID, then start LotteryEntryUseCase.Confirm when it pays for a lottery entry, or ResaleEntryUseCase.Confirm when it pays for a resale entry, with that card authorization and no calling fan. It SHALL acknowledge the notice once the decision is started, without waiting for its outcome. A notice for a card authorization that pays for a Checkout, that is not Authorized any more, or that no CardAuthorization has (NotFound: the platform did not open it), SHALL be acknowledged without effect. When the lookup or the start fails, the endpoint SHALL answer with Internal, so the provider delivers the notice again.

#### Scenario: Fan closed the browser

- **WHEN** a notice reports a fan's lottery card authorization Authorized and the fan never called Confirm
- **THEN** LotteryEntryUseCase.Confirm runs and the entry is made

#### Scenario: Resale application, browser closed

- **WHEN** a notice reports a fan's resale card authorization Authorized and the fan never called Confirm
- **THEN** ResaleEntryUseCase.Confirm runs and the resale entry is made

#### Scenario: Entry already made

- **WHEN** the notice arrives after the fan's Confirm made the entry
- **THEN** it is acknowledged and nothing changes

#### Scenario: Card authorization the platform did not open

- **WHEN** a notice names a provider card authorization ID that no CardAuthorization has
- **THEN** it is acknowledged and nothing changes

#### Scenario: Payment provider unreachable
- **WHEN** the payment provider cannot be reached when the endpoint looks up the card authorization, or the decision cannot be started
- **THEN** the endpoint answers with Internal and a redelivery handles the notice again

### Requirement: A plan subscription notice is synced

On a notice that a fan's plan subscription was created, changed or ended, the endpoint SHALL start FollowPlanUseCase.Sync for the provider subscription id the notice names and acknowledge the notice once it is started, without waiting for its end. It SHALL answer with Internal when Sync cannot be started, so the notice is delivered again. Sync of a subscription that is not a plan subscription has no effect.

#### Scenario: First month paid

- **WHEN** a notice reports that a fan's Hall subscription became paid
- **THEN** FollowPlanUseCase.Sync runs for it and the fan's FollowPlan is at Hall

#### Scenario: Sync fails
- **WHEN** Sync started for a notice and the payment provider does not answer for a minute
- **THEN** the notice was acknowledged, and Sync stores the subscription's state once the provider answers
