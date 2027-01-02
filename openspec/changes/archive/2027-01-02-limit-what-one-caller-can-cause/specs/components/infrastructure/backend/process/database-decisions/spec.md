## MODIFIED Requirements

### Requirement: No database change waits for the payment provider

A process SHALL NOT keep a database change open, or a stored record locked, while it asks the payment provider to change something. A call that gives a fan's email address to their customer record SHALL be given up after 30 seconds, so that the fan's later work, which waits for it, is not held up longer.

#### Scenario: Payment provider slow during a tier change
- **WHEN** the payment provider takes 20 seconds to answer the change of a fan's tier
- **THEN** the fan can follow an artist meanwhile without waiting for that answer

#### Scenario: Payment provider does not answer about an email address
- **WHEN** the payment provider does not answer while a fan's changed email address is given to their customer record
- **THEN** after 30 seconds the call is given up, and the workflow step is tried again
