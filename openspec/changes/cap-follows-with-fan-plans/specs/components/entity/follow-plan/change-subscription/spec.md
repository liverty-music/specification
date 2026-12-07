## Purpose

Moves a paid subscription to another tier at the payment provider: a bigger tier at once, a smaller tier or LiveHouse when the current period ends.

## ADDED Requirements

### Requirement: ChangeSubscription moves the subscription between tiers

Given a provider subscription id, its current tier and a requested tier, ChangeSubscription SHALL:
- for a bigger tier, move the subscription to it at once and charge the fan's saved card the difference for the rest of the current period;
- for a smaller paid tier, schedule the subscription to move to it when the current period ends;
- for LiveHouse, schedule the subscription to end when the current period ends;
- for the current tier, cancel any scheduled move or end, and otherwise change nothing.

It SHALL fail with FailedPrecondition, changing nothing, when the charge for a bigger tier is declined or needs the fan to confirm it, with NotFound when the subscription does not exist or has ended, and with Unavailable when the payment provider cannot be reached.

#### Scenario: Hall to Arena

- **WHEN** a Hall subscription with 15 of 30 days left is changed to Arena
- **THEN** it is at Arena at once and the fan is charged about half of the 400 JPY monthly difference

#### Scenario: Arena to Hall

- **WHEN** an Arena subscription is changed to Hall
- **THEN** it stays at Arena until its period ends and then renews at Hall

#### Scenario: Back to LiveHouse

- **WHEN** a Hall subscription is changed to LiveHouse
- **THEN** it stays at Hall until its period ends and then ends without renewing

#### Scenario: Scheduled change withdrawn

- **WHEN** a Hall subscription scheduled to end is changed to Hall
- **THEN** it no longer ends and renews at Hall

#### Scenario: Card declined

- **WHEN** a Hall subscription is changed to Arena and the card is declined
- **THEN** ChangeSubscription fails with FailedPrecondition and the subscription stays at Hall
