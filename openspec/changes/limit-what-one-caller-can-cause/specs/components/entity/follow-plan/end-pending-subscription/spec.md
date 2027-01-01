## Purpose

Ends a subscription that still waits for its first payment, so that no further card can be tried on it. A subscription that was paid is left alone.

## ADDED Requirements

### Requirement: EndPendingSubscription ends only a subscription nobody has paid

FollowPlan.EndPendingSubscription SHALL take a provider subscription id and end the subscription at once when it waits for its first payment. A subscription that has been paid, or has ended, SHALL stay as it is and the call SHALL succeed. The customer record SHALL keep the fan's email address. It SHALL fail with Unavailable when the payment provider cannot be reached.

#### Scenario: Waiting for the first payment

- **WHEN** EndPendingSubscription is called for a Hall subscription that waits for its first payment
- **THEN** the subscription has ended and can no longer be paid

#### Scenario: Paid meanwhile

- **WHEN** the fan paid the subscription just before the call
- **THEN** the call succeeds and the subscription goes on

#### Scenario: Provider unreachable

- **WHEN** the payment provider cannot be reached
- **THEN** EndPendingSubscription fails with Unavailable
