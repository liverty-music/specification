## MODIFIED Requirements

### Requirement: ChangeSubscription moves the subscription between tiers

Given a change id, a provider subscription id, its current tier, a requested tier and optionally a quote time, ChangeSubscription SHALL make the change; at most one is ever scheduled. Any change but one to a bigger tier replaces a scheduled move or end:
- for a smaller paid tier, schedule the subscription to move to it when the current period ends;
- for LiveHouse, schedule the subscription to end when the current period ends;
- for the current tier, withdraw any scheduled move or end.

#### Scenario: Arena to Hall

- **WHEN** an Arena subscription is changed to Hall
- **THEN** it stays at Arena until its period ends and then renews at Hall

#### Scenario: Back to LiveHouse

- **WHEN** a Hall subscription is changed to LiveHouse
- **THEN** it stays at Hall until its period ends and then ends without renewing

#### Scenario: Scheduled change withdrawn

- **WHEN** a Hall subscription scheduled to end is changed to Hall
- **THEN** it no longer ends and renews at Hall

#### Scenario: Another smaller tier while one is scheduled

- **WHEN** an Arena subscription scheduled to move to Hall is changed to LiveHouse
- **THEN** the move to Hall is withdrawn and the subscription ends with the period
