# components/entity/follow-plan Specification

## Purpose
A FollowPlan is the plan a fan holds, which sets how many artists the fan may follow. Each fan has at most one. A fan who never paid has none and is on LIVE HOUSE. The paid tiers are a monthly subscription with the payment provider; the FollowPlan mirrors its state.

| attribute | meaning | constraint |
|-----------|---------|------------|
| user_id | the fan who holds the plan | required; one FollowPlan per fan |
| tier | the plan in effect now | required; one of LiveHouse, Hall, Arena (shown as LIVE HOUSE, HALL, ARENA); a new FollowPlan starts at LiveHouse |
| status | whether the payment provider collected the latest charge | required; one of Active, PaymentFailed; a new FollowPlan starts Active |
| next tier | the smaller tier the plan moves to when the current period ends | optional; absent when no change is scheduled; when present, smaller than tier |
| period end time | when the current paid period ends and the plan renews or changes | present while tier is Hall or Arena, absent at LiveHouse |
| kept artist ids | the artists the fan chose to keep when the limit drops | zero to 100 artist ids; a new FollowPlan has none |
| provider customer id | the payment provider's record of the fan as a paying customer | optional; set once the fan first starts paying |
| provider subscription id | the payment provider's subscription for a paid tier | present while tier is Hall or Arena; unique |

Events announced about it:

| event | announced by | carries |
|-------|--------------|---------|
| FollowPlan.Changed | FollowPlan.Upsert | the FollowPlan as stored |

```mermaid
erDiagram
  User ||--o| FollowPlan : "holds"
```

```mermaid
stateDiagram-v2
    [*] --> Active
    Active --> PaymentFailed : a renewal charge fails
    PaymentFailed --> Active : a retried charge succeeds, or the plan returns to LiveHouse
```

## Requirements

### Requirement: Each tier has a follow limit and a monthly price

The tiers SHALL be, from smallest to biggest: LiveHouse, free, with a follow limit of 30 artists; Hall, 300 JPY a month including consumption tax, with a limit of 50; Arena, 700 JPY a month including consumption tax, with a limit of 100. Hall and Arena are the paid tiers. There SHALL be no tier without a limit.

#### Scenario: LiveHouse

- **WHEN** the tier is LiveHouse
- **THEN** its follow limit is 30 and its monthly price is 0 JPY

#### Scenario: Hall

- **WHEN** the tier is Hall
- **THEN** its follow limit is 50 and its monthly price is 300 JPY including tax

#### Scenario: Arena

- **WHEN** the tier is Arena
- **THEN** its follow limit is 100 and its monthly price is 700 JPY including tax

### Requirement: A paid tier is charged only at its price in the tier table

The prices set up at the payment provider for Hall and Arena SHALL each charge the tier's monthly price in JPY, every month, tax included. The service SHALL NOT start when one of them is missing, unknown to the provider or different, or when the provider refuses to show it to the service's key. When the provider cannot be reached at startup, the service SHALL start and check the prices before the first charge, which SHALL fail with Unavailable while the provider stays unreachable.

#### Scenario: A price differs from the table

- **WHEN** the provider's price for Hall charges 330 JPY and the service starts
- **THEN** the service does not start

#### Scenario: Provider unreachable at startup

- **WHEN** the provider cannot be reached at startup and a fan then starts paying while it is still unreachable
- **THEN** the payment fails with Unavailable and nothing is charged

#### Scenario: The key may not read the prices

- **WHEN** the service starts with a key that the provider does not allow to read prices
- **THEN** the service does not start

### Requirement: A fan without a FollowPlan is on LiveHouse

A new FollowPlan SHALL start at tier LiveHouse, status Active, with no next tier, no period end time and no kept artists. A fan who has no FollowPlan SHALL be treated exactly as a fan whose FollowPlan is new.

#### Scenario: Fan who never paid

- **WHEN** a fan has no FollowPlan
- **THEN** the fan's tier is LiveHouse and the follow limit is 30

### Requirement: A fan may follow one more artist only below the limit

A fan SHALL be allowed one more follow only when the number of artists the fan follows is below the follow limit of the fan's tier. A fan who follows more artists than the limit keeps those follows; only new follows are refused.

#### Scenario: Below the limit

- **WHEN** a LiveHouse fan follows 29 artists
- **THEN** one more follow is allowed

#### Scenario: At the limit

- **WHEN** a LiveHouse fan follows 30 artists
- **THEN** one more follow is not allowed

#### Scenario: Above the limit

- **WHEN** a LiveHouse fan follows 67 artists
- **THEN** one more follow is not allowed, and the 67 follows remain

### Requirement: Follows kept under a lower limit

Given a fan's Follows, the fan's kept artist ids and a follow limit, the Follows kept SHALL be chosen in this order until the limit is reached: first the Follows of kept artists, then the other Follows; within each group, by hype level from the most enthusiastic (Away, Nearby, Home, Watch), then by create time from the earliest, then by artist id. When the fan follows no more artists than the limit, every Follow is kept. The Follows not kept are the ones to remove.

#### Scenario: Picks kept first

- **WHEN** the limit is 30, the fan follows 45 artists and picked 30 of them, 10 of which are at Watch
- **THEN** the 30 picked Follows are kept, the Watch ones included, and the other 15 are removed

#### Scenario: Fewer picks than the limit

- **WHEN** the limit is 30, the fan follows 45 artists and picked 20 that are still followed
- **THEN** the 20 picks are kept, then the 10 other Follows with the highest hype levels

#### Scenario: No picks

- **WHEN** the limit is 30 and the fan follows 45 artists, 25 at Away and 20 at Nearby, and picked none
- **THEN** the 25 Away Follows and the 5 earliest Nearby Follows are kept

#### Scenario: Within the limit

- **WHEN** the limit is 50 and the fan follows 45 artists
- **THEN** every Follow is kept

### Requirement: Nothing is charged before the prices are checked

While the service runs without having checked the prices at startup, nothing SHALL be charged or scheduled until the check passes: the attempt SHALL fail with Unavailable while the provider cannot be reached, and with Internal when a price differs or the provider refuses to show it to the service's key.

#### Scenario: The refusal shows only after the start

- **WHEN** the provider cannot be reached at startup, and answers the check before the first charge by refusing to show the prices to the key
- **THEN** the payment fails with Internal, nothing is charged, and the service keeps running

### Requirement: The billing page stays available after the paid plan ends

A FollowPlan's billing page SHALL be available exactly when the FollowPlan has a provider customer id, whatever its tier: a fan who returned to LiveHouse can still read the receipts of the paid months.

#### Scenario: Fan at Hall

- **WHEN** a fan pays for Hall
- **THEN** the billing page is available

#### Scenario: Back on LiveHouse

- **WHEN** a paid plan has ended and the fan is at LiveHouse
- **THEN** the billing page is still available

#### Scenario: Fan who has no FollowPlan

- **WHEN** a fan never started paying and has no FollowPlan
- **THEN** the billing page is not available

#### Scenario: Fan who left before the first payment completed

- **WHEN** a fan at LiveHouse has a provider customer id because the fan started paying, and the first payment was never completed
- **THEN** the billing page is available, and it holds no receipt
