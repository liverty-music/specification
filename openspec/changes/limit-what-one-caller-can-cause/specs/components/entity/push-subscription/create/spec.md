## ADDED Requirements

### Requirement: A fan keeps at most 10 push subscriptions

When Create stores a PushSubscription that gives the fan an eleventh, it SHALL remove the fan's oldest one together with the change, so a fan who changes browsers often still gets notifications on the newest. The removed one SHALL NOT be announced, because the fan did not turn it off.

#### Scenario: Eleventh browser

- **WHEN** Create runs with a new endpoint for a fan who has 10 PushSubscriptions
- **THEN** the new one is stored, the oldest is gone and the fan has 10

#### Scenario: Two new browsers at once

- **WHEN** Create runs twice at the same time, with two new endpoints, for a fan who has 10 PushSubscriptions
- **THEN** the fan has 10 afterwards, both new ones among them
