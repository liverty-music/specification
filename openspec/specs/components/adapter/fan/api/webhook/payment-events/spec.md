# Payment Events

## Purpose

Receives notices from the payment provider about the platform's charges and payouts, applies each at most once, and has each dispute that the card issuer of an Order's user raises answered, and settled when it closes.

## Requirements

### Requirement: Only authentic notices are accepted

The endpoint SHALL accept only notices signed with the platform's signing secret for this endpoint and at most 300 seconds old; any other notice SHALL be rejected with Unauthenticated and not applied. While no signing secret is configured, every notice SHALL be rejected with Unavailable.

#### Scenario: Forged notice

- **WHEN** a notice arrives with an invalid signature
- **THEN** it is rejected with Unauthenticated and nothing changes

#### Scenario: Endpoint not configured

- **WHEN** a notice arrives while no signing secret is configured
- **THEN** it is rejected with Unavailable

### Requirement: Each notice is applied at most once

Each notice SHALL be applied at most once however often it is delivered. A notice already applied SHALL be acknowledged without effect. A notice SHALL count as applied only after its handling succeeded; when handling fails, the endpoint SHALL answer with Internal so the provider delivers it again.

#### Scenario: Duplicate delivery

- **WHEN** the same notice is delivered twice
- **THEN** it is applied once and the second delivery is acknowledged without effect

#### Scenario: Handling fails

- **WHEN** handling a notice fails
- **THEN** the endpoint answers with Internal, the notice is not counted as applied, and a redelivery handles it again

### Requirement: A dispute is answered

On a notice that the card issuer of an Order's user opened a dispute, the endpoint SHALL find the Order with Order.GetByProviderPaymentID using the notice's provider payment ID and start DisputeUseCase.Respond for that Order and the provider dispute ID, at most once per provider dispute.

#### Scenario: Dispute on a platform order

- **WHEN** a dispute notice names the payment of a Paid Order
- **THEN** DisputeUseCase.Respond starts for that Order and that dispute

#### Scenario: Refund already applied

- **WHEN** a dispute notice arrives for an Order an admin already refunded for a 中止
- **THEN** DisputeUseCase.Respond starts for it, which contests the dispute with the refund as evidence

#### Scenario: Notice delivered again after its handling failed

- **WHEN** a dispute notice is delivered again for a provider dispute whose Respond already started
- **THEN** no second Respond starts and the notice is acknowledged

### Requirement: An escalated dispute is answered

On a notice that the payment provider took the disputed money back, the endpoint SHALL find the Order with Order.GetByProviderPaymentID using the notice's provider payment ID and start DisputeUseCase.Respond for that Order and dispute as an escalation, at most once per provider dispute, whether or not the dispute was recorded yet: Respond reads the dispute's current state from the payment provider.

#### Scenario: Inquiry escalated

- **WHEN** a notice reports that the payment provider took back the money of a dispute that started as an inquiry
- **THEN** DisputeUseCase.Respond starts for the escalation, even when the notice that opened the dispute has not been handled yet

### Requirement: A dispute notice without an Order is left for manual review

A dispute notice without a provider payment ID SHALL be acknowledged and left for manual review. When the lookup of the Order fails with anything other than NotFound, or Respond cannot be started, the endpoint SHALL answer with Internal.

#### Scenario: Dispute on an unknown payment

- **WHEN** a dispute notice names a payment that belongs to no Order and no plan
- **THEN** the notice is acknowledged and nothing changes

### Requirement: Other notices are acknowledged

Notices that a charge completed, that a refund was applied, that a payout was reversed, or that the platform's own bank payout succeeded or failed, and notices of any other kind than a dispute, a fraud warning, a completed card authentication or a plan subscription that was created, changed or ended, SHALL be acknowledged without effect.

#### Scenario: Refund confirmation

- **WHEN** a notice confirms a refund the platform issued
- **THEN** it is acknowledged and nothing changes

#### Scenario: Completed charge

- **WHEN** a notice reports that the charge of a fan's checkout or of a won lottery entry completed
- **THEN** it is acknowledged and nothing changes, because OrderUseCase.Issue already made the Order Paid with Order.Issue, which announced it

### Requirement: A completed card authentication confirms the entry

On a notice that a card authorization became Authorized, the endpoint SHALL find the card authorization with CardAuthorization.GetByProviderCardAuthorizationID using the notice's provider card authorization ID, then start LotteryEntryUseCase.Confirm when it pays for a lottery entry, or ResaleEntryUseCase.Confirm when it pays for a resale entry, with that card authorization and no calling fan. It SHALL acknowledge the notice once the decision is started, without waiting for its outcome.

#### Scenario: Fan closed the browser

- **WHEN** a notice reports a fan's lottery card authorization Authorized and the fan never called Confirm
- **THEN** LotteryEntryUseCase.Confirm runs and the entry is made

#### Scenario: Resale application, browser closed

- **WHEN** a notice reports a fan's resale card authorization Authorized and the fan never called Confirm
- **THEN** ResaleEntryUseCase.Confirm runs and the resale entry is made

### Requirement: A card authorization notice with no entry to confirm has no effect

A notice for a card authorization that pays for a Checkout, that is not Authorized any more, or that no CardAuthorization has (NotFound: the platform did not open it), SHALL be acknowledged without effect.

#### Scenario: Entry already made

- **WHEN** the notice arrives after the fan's Confirm made the entry
- **THEN** it is acknowledged and nothing changes

#### Scenario: Card authorization the platform did not open

- **WHEN** a notice names a provider card authorization ID that no CardAuthorization has
- **THEN** it is acknowledged and nothing changes

### Requirement: A card authorization notice that cannot be handled is delivered again

When the lookup of the card authorization or the start of the decision fails, the endpoint SHALL answer with Internal, so the provider delivers the notice again.

#### Scenario: Payment provider unreachable
- **WHEN** the payment provider cannot be reached when the endpoint looks up the card authorization, or the decision cannot be started
- **THEN** the endpoint answers with Internal and a redelivery handles the notice again

### Requirement: A closed dispute is settled

On a notice that a dispute against an Order's payment closed, the endpoint SHALL find the Order with Order.GetByProviderPaymentID and start DisputeUseCase.Settle for it with the provider dispute ID and the outcome: Won when the dispute was won, or when an inquiry closed without becoming a chargeback, and Lost when it was lost or resolved by a prevention service that refunded the cardholder.

#### Scenario: Dispute won

- **WHEN** a notice reports that a dispute against a Paid Order's payment was won
- **THEN** DisputeUseCase.Settle starts for it with the outcome Won

#### Scenario: Inquiry closed

- **WHEN** a notice reports that an inquiry against an Order's payment closed without a chargeback
- **THEN** DisputeUseCase.Settle starts for it with the outcome Won

### Requirement: Settle starts once per dispute and outcome

The endpoint SHALL start Settle at most once per provider dispute and outcome, sharing the Lost one with the Settle that an accepted dispute starts. A notice of a closed dispute for a payment that belongs to no Order SHALL be acknowledged and left for manual review. When the lookup fails with anything other than NotFound, or Settle cannot be started, the endpoint SHALL answer with Internal.

#### Scenario: Accepted dispute closed

- **WHEN** a notice reports lost for a dispute the platform accepted, whose Settle already started
- **THEN** no second Settle starts and the notice is acknowledged

#### Scenario: Lost dispute later won

- **WHEN** a notice reports won for a dispute whose Settle with the outcome Lost already ran
- **THEN** DisputeUseCase.Settle starts with the outcome Won

### Requirement: A plan subscription notice is synced

On a notice that a fan's plan subscription was created, changed or ended, the endpoint SHALL start FollowPlanUseCase.Sync for the provider subscription id the notice names and acknowledge the notice once it is started, without waiting for its end. It SHALL answer with Internal when Sync cannot be started, so the notice is delivered again. Sync of a subscription that is not a plan subscription has no effect.

#### Scenario: First month paid

- **WHEN** a notice reports that a fan's Hall subscription became paid
- **THEN** FollowPlanUseCase.Sync runs for it and the fan's FollowPlan is at Hall

#### Scenario: Sync fails
- **WHEN** Sync started for a notice and the payment provider does not answer for a minute
- **THEN** the notice was acknowledged, and Sync stores the subscription's state once the provider answers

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

### Requirement: A notice is at most 1 MiB

The endpoint SHALL refuse a notice larger than 1 MiB with ResourceExhausted, before it checks the signature and without reading the rest of it.

#### Scenario: Notice too large

- **WHEN** a notice of 2 MiB arrives
- **THEN** it is refused with ResourceExhausted and nothing changes

#### Scenario: Ordinary notice

- **WHEN** an authentic notice of 30 KiB arrives
- **THEN** it is applied
