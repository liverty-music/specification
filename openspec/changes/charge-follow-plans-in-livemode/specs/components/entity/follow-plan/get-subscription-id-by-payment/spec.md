# components/entity/follow-plan/get-subscription-id-by-payment Specification

## Purpose
Finds the plan subscription a payment was made for, so that a dispute or a fraud warning, which names only the payment, reaches the fan's plan.

## ADDED Requirements

### Requirement: GetSubscriptionIDByPayment finds the subscription a payment was made for

Given a provider payment id, GetSubscriptionIDByPayment SHALL return the provider subscription id of the plan subscription the payment was made for, be it the first month, a renewal or the difference of an upgrade. It SHALL fail with NotFound for an unknown payment, one that was made for no subscription and one whose subscription names no fan, and with Unavailable when the payment provider cannot be reached.

#### Scenario: Payment of a renewal

- **WHEN** GetSubscriptionIDByPayment is called with the payment of a Hall renewal
- **THEN** it returns the id of that Hall subscription

#### Scenario: Payment of a ticket

- **WHEN** the payment was made for a ticket
- **THEN** GetSubscriptionIDByPayment fails with NotFound

#### Scenario: Provider unreachable

- **WHEN** the payment provider cannot be reached
- **THEN** GetSubscriptionIDByPayment fails with Unavailable
