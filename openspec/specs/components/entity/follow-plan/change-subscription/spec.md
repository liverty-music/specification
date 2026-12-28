# components/entity/follow-plan/change-subscription Specification

## Purpose
Moves a paid subscription to another tier at the payment provider: a bigger tier at once, a smaller tier or LiveHouse when the current period ends.

## Requirements

### Requirement: ChangeSubscription moves the subscription between tiers

Given a change id, a provider subscription id, its current tier, a requested tier and optionally a quote time, ChangeSubscription SHALL replace any scheduled move or end with the requested change, so at most one change is ever scheduled:
- for a bigger tier, move the subscription to it at once, charge the fan's saved card the difference for the rest of the current period, and withdraw a scheduled change only once that charge succeeded. With a quote time, the difference is computed as of that time, so the charge equals what PreviewSubscriptionChange quoted for it; a quote time before the current period began fails with Aborted, changing nothing;
- for a smaller paid tier, schedule the subscription to move to it when the current period ends;
- for LiveHouse, schedule the subscription to end when the current period ends;
- for the current tier, withdraw any scheduled move or end.

The change id names one change: repeating the call with the same change id SHALL NOT charge the fan a second time, also when the answer to the first call was lost.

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

#### Scenario: Upgrade while an end is scheduled

- **WHEN** a Hall subscription scheduled to end is changed to Arena
- **THEN** it is at Arena at once, the fan is charged the difference, and it renews at Arena

#### Scenario: Another smaller tier while one is scheduled

- **WHEN** an Arena subscription scheduled to move to Hall is changed to LiveHouse
- **THEN** the move to Hall is withdrawn and the subscription ends with the period

#### Scenario: Charged what was quoted

- **WHEN** a Hall subscription is priced for Arena and, minutes later, changed to Arena with the quote's time
- **THEN** the fan is charged exactly the quoted charge amount

#### Scenario: Same change sent again

- **WHEN** a Hall subscription is changed to Arena, the answer is lost, and the change is sent again with the same change id
- **THEN** the fan is charged the difference once

#### Scenario: Quote of an earlier period

- **WHEN** a Hall subscription renews and is then changed to Arena with a quote time from before the renewal
- **THEN** ChangeSubscription fails with Aborted and the subscription stays at Hall

#### Scenario: Card declined

- **WHEN** a Hall subscription is changed to Arena and the card is declined
- **THEN** ChangeSubscription fails with FailedPrecondition and the subscription stays at Hall with any earlier scheduled change still in place
