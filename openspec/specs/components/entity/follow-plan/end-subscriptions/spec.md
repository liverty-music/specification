# components/entity/follow-plan/end-subscriptions Specification

## Purpose
Ends, at once, every subscription a paying customer has at the payment provider, without refunding the rest of a period. Used when the fan's account goes away.

## Requirements

### Requirement: EndSubscriptions ends every subscription of the customer now

EndSubscriptions SHALL end at once every subscription of the given provider customer id that has not ended, whether paid, failing renewal or still waiting for its first payment, with no further charge and no refund for the rest of a current period. A customer whose subscriptions have all ended SHALL count as done and EndSubscriptions SHALL succeed. It SHALL fail with Unavailable when the payment provider cannot be reached.

#### Scenario: Active subscription

- **WHEN** EndSubscriptions is called for a customer with an active Arena subscription with 10 days left
- **THEN** the subscription ends at once and nothing is refunded

#### Scenario: Subscription waiting for payment

- **WHEN** the customer also has a subscription waiting for its first payment
- **THEN** it ends too and can no longer be paid

#### Scenario: Already ended

- **WHEN** every subscription of the customer has ended
- **THEN** EndSubscriptions succeeds and nothing changes
