## ADDED Requirements

### Requirement: No database change stays open during a call to an external system

A backend process SHALL NOT keep a database change or a lock open while it waits for an external system, such as the payment provider or the identity provider. Work that must not overlap for one record SHALL be put in order in another way.

#### Scenario: Slow payment provider

- **WHEN** the payment provider takes 20 seconds to answer and 30 fans subscribe to Hall at the same time
- **THEN** the other fans' calls are served, and no call fails for lack of a database connection

#### Scenario: One fan repeats a call

- **WHEN** one fan sends Subscribe 20 times at the same time
- **THEN** the other fans' calls are served meanwhile

#### Scenario: Two changes of one fan

- **WHEN** a fan's email changes while the fan's Subscribe waits for the payment provider
- **THEN** the payment provider's customer record ends with the new email
