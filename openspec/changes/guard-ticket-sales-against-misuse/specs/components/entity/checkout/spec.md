## MODIFIED Requirements

### Requirement: A checkout holds for 15 minutes

A new Checkout SHALL start Held, with a hold expiry 15 minutes after its create time, or, when it replaces a holding Checkout, with the hold expiry of that one.

#### Scenario: New checkout
- **WHEN** a fan starts a checkout at 18:00
- **THEN** the Checkout is Held and its hold expires at 18:15

#### Scenario: Checkout that replaces another
- **WHEN** a Checkout created at 18:05 replaces a holding one that expires at 18:15
- **THEN** it is Held and its hold expires at 18:15
