# Spec Delta

## MODIFIED Requirements

### Requirement: No database change waits for the payment provider

A process SHALL NOT keep a database change open, or a stored record locked, while it asks the payment provider to change something, except for at most 30 seconds in two cases:
- FollowPlanUseCase.Subscribe starts a subscription, whose answer carries a payment secret that SHALL NOT be recorded;
- a fan's email address is given to their customer record, so that an older address never overwrites a newer one.

#### Scenario: Payment provider slow during a tier change
- **WHEN** the payment provider takes 20 seconds to answer the change of a fan's tier
- **THEN** the fan can follow an artist meanwhile without waiting for that answer

#### Scenario: Payment provider does not answer about an email address
- **WHEN** the payment provider does not answer while a fan's changed email address is given to their customer record
- **THEN** after 30 seconds the fan's record is free again, and the workflow step is tried again
