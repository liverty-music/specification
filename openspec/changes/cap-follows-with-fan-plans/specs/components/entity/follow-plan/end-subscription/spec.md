## Purpose

Ends a paid subscription at once at the payment provider, without refunding the rest of the period.

## ADDED Requirements

### Requirement: EndSubscription ends the subscription now

EndSubscription SHALL end the given subscription at once, with no further charge and no refund for the rest of the current period. A subscription that has already ended SHALL count as ended and EndSubscription SHALL succeed. It SHALL fail with Unavailable when the payment provider cannot be reached.

#### Scenario: Active subscription

- **WHEN** EndSubscription is called for an active Arena subscription with 10 days left
- **THEN** the subscription ends at once and nothing is refunded

#### Scenario: Already ended

- **WHEN** EndSubscription is called for a subscription that has ended
- **THEN** it succeeds and nothing changes
