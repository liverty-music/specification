# components/entity/follow-plan/change-subscription Specification

## Purpose
Moves a paid subscription to another tier at the payment provider: a bigger tier at once, a smaller tier or LiveHouse when the current period ends.

## Requirements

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

### Requirement: A bigger tier is charged and applied at once

For a bigger tier, ChangeSubscription SHALL charge the fan's saved card the difference for the rest of the current period and, once it is paid, move the subscription at once and withdraw a scheduled change. With a quote time, the difference is computed as of that time, so the charge equals what PreviewSubscriptionChange quoted for it; a quote time before the current period began fails with Aborted, changing nothing.

#### Scenario: Hall to Arena

- **WHEN** a Hall subscription with 15 of 30 days left is changed to Arena
- **THEN** it is at Arena at once and the fan is charged about half of the 400 JPY monthly difference

#### Scenario: Upgrade while an end is scheduled

- **WHEN** a Hall subscription scheduled to end is changed to Arena
- **THEN** it is at Arena at once, the fan is charged the difference, and it renews at Arena

#### Scenario: Charged what was quoted

- **WHEN** a Hall subscription is priced for Arena and, minutes later, changed to Arena with the quote's time
- **THEN** the fan is charged exactly the quoted charge amount

#### Scenario: Quote of an earlier period

- **WHEN** a Hall subscription renews and is then changed to Arena with a quote time from before the renewal
- **THEN** ChangeSubscription fails with Aborted and the subscription stays at Hall

#### Scenario: Card declined

- **WHEN** a Hall subscription is changed to Arena and the card is declined
- **THEN** ChangeSubscription succeeds, the subscription stays at Hall with any earlier scheduled change still in place, and the charge waits for the fan's payment

### Requirement: A repeated change id does not charge twice

The change id names one change: repeating the ChangeSubscription call with the same change id SHALL NOT charge the fan a second time, also when the answer to the first call was lost.

#### Scenario: Same change sent again

- **WHEN** a Hall subscription is changed to Arena, the answer is lost, and the change is sent again with the same change id
- **THEN** the fan is charged the difference once

### Requirement: ChangeSubscription fails for no subscription or provider

ChangeSubscription SHALL fail with NotFound when the subscription does not exist or has ended, and with Unavailable when the payment provider cannot be reached.

#### Scenario: Change of an ended subscription

- **WHEN** ChangeSubscription is called for a subscription that has ended
- **THEN** it fails with NotFound

#### Scenario: Provider unreachable during a change

- **WHEN** ChangeSubscription is called and the payment provider cannot be reached
- **THEN** it fails with Unavailable

### Requirement: An upgrade the saved card does not pay waits for the fan

When the saved card is declined or needs the fan's authentication, ChangeSubscription to a bigger tier SHALL succeed with the subscription left at its tier and the charge waiting for the fan's payment. Paying it SHALL move the subscription as a paid upgrade does, and a card entered for it SHALL become the saved card. The waiting charge SHALL lapse after 23 hours, and a later change of the subscription SHALL void it, so at most one charge waits.

#### Scenario: The bank asks for authentication

- **WHEN** a Hall subscription scheduled to end is changed to Arena and the card issuer asks the fan to authenticate
- **THEN** the subscription stays at Hall and scheduled to end, and the charge waits for the fan's payment

#### Scenario: Paid with another card

- **WHEN** the saved card was declined for Arena and the fan pays the waiting charge with another card
- **THEN** the subscription is at Arena, the difference is charged once, and the other card is the saved card

#### Scenario: Asked again while a charge waits

- **WHEN** a charge for Arena waits and the subscription is changed to Arena again
- **THEN** the first charge can no longer be paid and only the new one can

#### Scenario: Returned to LiveHouse while a charge waits

- **WHEN** a charge for Arena waits and the subscription is changed to LiveHouse
- **THEN** the charge can no longer be paid and the subscription ends with its period

#### Scenario: Current tier chosen while a charge waits

- **WHEN** a charge for Arena waits and the subscription is changed to Hall, its current tier
- **THEN** the charge can no longer be paid and the subscription renews at Hall
