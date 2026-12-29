# components/usecase/follow-plan/set-tier Specification

## Purpose
FollowPlanUseCase.SetTier moves a paying fan to another tier: a bigger one at once, a smaller one or LiveHouse at the end of the paid period, or back to the current tier to withdraw a scheduled change. It brings the FollowPlan up to date with FollowPlanUseCase.Sync before answering, so the fan's app sees the result at once.

## Requirements

### Requirement: SetTier changes a paid subscription

SetTier SHALL then make the change and bring the FollowPlan up to date: read the subscription (FollowPlan.GetSubscription), failing with NotFound when it has ended and with FailedPrecondition when it is not paid yet, change it (FollowPlan.ChangeSubscription, with the quote time when one is given) from the tier the payment provider holds, which the FollowPlan follows only after Sync, to the requested one, and run Sync for the subscription.

#### Scenario: Upgrade

- **WHEN** a fan at Hall calls SetTier with Arena
- **THEN** the subscription moves to Arena at once, and when SetTier answers, the fan's FollowPlan is at Arena

#### Scenario: Downgrade

- **WHEN** a fan at Arena calls SetTier with LiveHouse
- **THEN** the subscription is scheduled to end with the period, and when SetTier answers, the fan's FollowPlan is at Arena with next tier LiveHouse

#### Scenario: Card declined on upgrade

- **WHEN** a fan at Hall calls SetTier with Arena and the card is declined
- **THEN** SetTier returns the FollowPlan at Hall and the payment secret

### Requirement: SetTier refuses a fan who has no paid tier

SetTier SHALL read the fan's FollowPlan (FollowPlan.GetByUserID) and fail with FailedPrecondition when the fan has none or its tier is LiveHouse, because a LiveHouse fan pays through Subscribe.

#### Scenario: LiveHouse fan

- **WHEN** a fan at LiveHouse calls SetTier with Hall
- **THEN** SetTier fails with FailedPrecondition and nothing is changed

### Requirement: An upgrade with a stale or future quote time is aborted

A quote time MAY be given to SetTier, the one of the quote the fan confirmed; for a change to a bigger tier SetTier SHALL fail with Aborted, changing nothing, when it is in the future or more than an hour old, because the time decides the amount charged and a later one would charge less. Other changes charge nothing and ignore it.

#### Scenario: Quote time in the future

- **WHEN** a fan at Hall calls SetTier with Arena and a quote time later than now
- **THEN** SetTier fails with Aborted and the fan stays at Hall

#### Scenario: Old quote

- **WHEN** a fan at Hall calls SetTier with Arena and a quote time from two hours ago
- **THEN** SetTier fails with Aborted and the fan stays at Hall

### Requirement: A refused change keeps its code and a failed Sync does not fail SetTier

When the change of the subscription succeeded and Sync fails for good, SetTier SHALL still succeed, because the change is made; the payment provider's next notice about the subscription runs Sync again. A refusal of the change SHALL be returned with its own code.

#### Scenario: Sync fails after the change

- **WHEN** a fan at Hall calls SetTier with Arena, the change succeeds and Sync fails for good
- **THEN** SetTier succeeds

### Requirement: Changes and Syncs of one subscription run one after the other

Changes and Syncs of one subscription SHALL run one after the other.

#### Scenario: Two changes at the same time
- **WHEN** a fan at Hall asks for Arena on one device and for LiveHouse on another at the same moment
- **THEN** one change is made after the other, and the FollowPlan ends as the payment provider's subscription is after the second

### Requirement: A started change runs to its end when the caller is gone

A change that SetTier started SHALL run to its end when the caller is gone, and a step that fails temporarily SHALL be tried again; a change made again after it succeeded SHALL charge nothing. When it has not ended 8 seconds after SetTier began to wait for it, SetTier SHALL fail with Unavailable while the change goes on.

#### Scenario: Server stops after the charge
- **WHEN** the fan's card was charged for Arena and the process stops before the FollowPlan is stored
- **THEN** once the process runs again the FollowPlan is at Arena and the fan was charged once

### Requirement: SetTier hands an unpaid upgrade to the fan's app

When a change to a bigger tier was made and the FollowPlan is not at that tier, SetTier SHALL read the subscription (FollowPlan.GetSubscription) and return, with the FollowPlan, the payment secret it reports, so the fan completes the payment in the app. The tier then changes when the payment provider reports the payment (Sync), as after Subscribe. When the subscription cannot be read, SetTier SHALL fail with that step's code; asking again charges once.

#### Scenario: The bank asks for authentication

- **WHEN** a fan at Hall calls SetTier with Arena and the card issuer asks the fan to authenticate
- **THEN** SetTier returns the FollowPlan at Hall and the payment secret, and once the fan has paid, Sync stores Arena

#### Scenario: Upgrade paid by the saved card

- **WHEN** the saved card pays the difference
- **THEN** SetTier returns the FollowPlan at Arena and no payment secret

#### Scenario: Paid, but not stored yet

- **WHEN** the saved card paid and the FollowPlan could not be brought up to date
- **THEN** SetTier returns the FollowPlan at Hall and no payment secret
