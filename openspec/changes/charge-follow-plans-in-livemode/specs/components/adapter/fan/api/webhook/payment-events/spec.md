# Spec Delta

## MODIFIED Requirements

### Requirement: A dispute is answered

On a notice that the card issuer of an Order's user opened a dispute, the endpoint SHALL find the Order with Order.GetByProviderPaymentID using the notice's provider payment ID and start DisputeUseCase.Respond for that Order and the provider dispute ID, at most once per provider dispute. On a notice that the payment provider took the disputed money back, the endpoint SHALL start DisputeUseCase.Respond for that Order and dispute as an escalation, at most once per provider dispute, whether or not the dispute was recorded yet: Respond reads the dispute's current state from the payment provider. A dispute notice without a provider payment ID SHALL be acknowledged and left for manual review. When the lookup fails with anything other than NotFound, or Respond cannot be started, the endpoint SHALL answer with Internal.

#### Scenario: Dispute on a platform order

- **WHEN** a dispute notice names the payment of a Paid Order
- **THEN** DisputeUseCase.Respond starts for that Order and that dispute

#### Scenario: Dispute on an unknown payment

- **WHEN** a dispute notice names a payment that belongs to no Order and no plan
- **THEN** the notice is acknowledged and nothing changes

#### Scenario: Refund already applied

- **WHEN** a dispute notice arrives for an Order an admin already refunded for a 中止
- **THEN** DisputeUseCase.Respond starts for it, which contests the dispute with the refund as evidence

#### Scenario: Notice delivered again after its handling failed

- **WHEN** a dispute notice is delivered again for a provider dispute whose Respond already started
- **THEN** no second Respond starts and the notice is acknowledged

#### Scenario: Inquiry escalated

- **WHEN** a notice reports that the payment provider took back the money of a dispute that started as an inquiry
- **THEN** DisputeUseCase.Respond starts for the escalation, even when the notice that opened the dispute has not been handled yet

### Requirement: Other notices are acknowledged

Notices that a charge completed, that a refund was applied, that a payout was reversed, or that the platform's own bank payout succeeded or failed, and notices of any other kind than a dispute, a fraud warning, a completed card authentication or a plan subscription that was created, changed or ended, SHALL be acknowledged without effect.

#### Scenario: Refund confirmation

- **WHEN** a notice confirms a refund the platform issued
- **THEN** it is acknowledged and nothing changes

#### Scenario: Completed charge

- **WHEN** a notice reports that the charge of a fan's checkout or of a won lottery entry completed
- **THEN** it is acknowledged and nothing changes, because OrderUseCase.Issue already made the Order Paid with Order.Issue, which announced it

## ADDED Requirements

### Requirement: A disputed plan payment stops the renewal

On a notice that a dispute was opened, or its money taken back, for a payment that belongs to no Order, and on a notice that the card issuer warns of a fraudulent payment, the endpoint SHALL run FollowPlanUseCase.StopRenewal with the provider payment ID and the id of the dispute or warning. It SHALL answer with Internal when StopRenewal fails, so the notice is delivered again. A warning without a provider payment ID SHALL be acknowledged and left for manual review.

#### Scenario: Dispute on a plan payment

- **WHEN** a dispute notice names the payment of a fan's Hall plan
- **THEN** StopRenewal runs for that payment and no DisputeUseCase runs

#### Scenario: Fraud warning on a plan payment

- **WHEN** a notice warns that the payment of a fan's Hall plan is fraudulent
- **THEN** StopRenewal runs for that payment

#### Scenario: StopRenewal fails

- **WHEN** the payment provider cannot be reached while the plan of the payment is looked up
- **THEN** the endpoint answers with Internal and a redelivery handles the notice again
