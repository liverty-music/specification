# components/usecase/follow-plan/sync Specification

## Purpose
FollowPlanUseCase.Sync brings a fan's FollowPlan in line with the payment provider's current state of one subscription, and when the follow limit drops, removes the follows beyond the new limit. The payment provider's notices about the subscription start it (components/adapter/fan/api/webhook/payment-events), and FollowPlanUseCase.SetTier runs it after a change.

```mermaid
sequenceDiagram
autonumber
participant UC as FollowPlanUseCase.Sync
participant FollowPlan
participant User
participant Follow
UC->>FollowPlan: GetSubscription
break Pending
  Note over UC: succeed, change nothing
end
UC->>User: Get
break fan no longer exists
  UC->>FollowPlan: EndSubscriptions
end
Note over UC: one Sync per fan at a time, the subscription read again inside
UC->>FollowPlan: GetByUserID
break another paid subscription is stored
  Note over UC: succeed, change nothing, report a second paid one for manual review
end
opt the new tier's limit is below the stored tier's
  UC->>Follow: ListByUser
  loop each Follow not kept
    UC->>Follow: Unfollow
  end
  UC->>FollowPlan: SetKeptArtists "none"
end
UC->>FollowPlan: Upsert
```

## Requirements

### Requirement: Sync stores the subscription's current state

Sync SHALL read the subscription (FollowPlan.GetSubscription) instead of trusting a notice's content. For a Pending subscription it SHALL change nothing. Otherwise it SHALL read the fan it names (User.Get). When the fan no longer exists, Sync SHALL end every subscription of the customer (FollowPlan.EndSubscriptions), so a payment made around the account's deletion is never renewed, and change nothing else. It SHALL then read the fan's FollowPlan (FollowPlan.GetByUserID; none means a new one) and store (FollowPlan.Upsert): for Active or PaymentFailed, the subscription's tier, status, next tier, period end time and ids; for Ended, tier LiveHouse, status Active, no next tier, no period end time and no provider subscription id, keeping the provider customer id. When the stored FollowPlan holds a different provider subscription id at Hall or Arena, Sync SHALL change nothing, and when this subscription is Active or PaymentFailed it SHALL also report the second paid subscription for manual review. A failure of any step SHALL be returned with its own code, so the notice is delivered again.

#### Scenario: First payment completed

- **WHEN** the fan's Hall subscription becomes Active and the fan's FollowPlan is at LiveHouse
- **THEN** the FollowPlan is at Hall with the subscription's period end time

#### Scenario: Renewal failing

- **WHEN** the subscription is PaymentFailed
- **THEN** the FollowPlan keeps its tier and its status is PaymentFailed

#### Scenario: Downgrade scheduled

- **WHEN** the fan's Arena subscription is scheduled to move to Hall
- **THEN** the FollowPlan is at Arena with next tier Hall

#### Scenario: Notice for a pending subscription

- **WHEN** Sync runs for a subscription the fan has not paid yet
- **THEN** nothing changes

#### Scenario: Notices out of order

- **WHEN** a notice that the subscription was created arrives after the notice that it was paid
- **THEN** the FollowPlan is at the paid tier either way

#### Scenario: Fan deleted

- **WHEN** the subscription is Active and names a fan who no longer exists
- **THEN** every subscription of the customer is ended and Sync succeeds

#### Scenario: Old subscription ends after a new one is paid

- **WHEN** the fan's FollowPlan holds an Active Arena subscription and Sync runs for an earlier subscription of the fan that has Ended
- **THEN** the FollowPlan stays at Arena

#### Scenario: Second paid subscription

- **WHEN** the fan's FollowPlan holds an Active Hall subscription and Sync runs for another Active subscription of the same fan
- **THEN** the FollowPlan is unchanged and the second subscription is reported for manual review

### Requirement: Syncs for one fan run one at a time on the latest state

Syncs for the same fan SHALL run one after the other, and each SHALL read the subscription after the Sync before it has finished, so the state stored last is the payment provider's latest, whatever order two notices are handled in.

#### Scenario: Scheduled end and its withdrawal handled at once

- **WHEN** a notice that the Hall subscription will end and a notice that the end was withdrawn are handled at the same moment
- **THEN** the FollowPlan ends at Hall with no next tier

### Requirement: A lower limit removes the follows not kept

When the follow limit of the tier Sync is about to store is lower than the limit of the stored tier, Sync SHALL read the fan's Follows (Follow.ListByUser), remove each Follow that the FollowPlan entity rule "Follows kept under a lower limit" does not keep for the new limit and the stored kept artist ids (Follow.Unfollow), and clear the kept artist ids (FollowPlan.SetKeptArtists). The removals, the clearing and storing the new tier SHALL take effect together or not at all, and one after the other with the fan's follows, so a follow made while Sync runs is counted against the new limit.

#### Scenario: Plan ends with picks

- **WHEN** a fan at Hall who follows 45 artists and picked 30 has the subscription end
- **THEN** the 15 artists not picked are unfollowed, the picks are cleared, and the FollowPlan is at LiveHouse

#### Scenario: Payment failed for good

- **WHEN** a fan at Arena who follows 80 artists and picked none has the subscription end after failed renewals
- **THEN** the 30 Follows with the highest hype levels remain and the other 50 are unfollowed

#### Scenario: Within the new limit

- **WHEN** a fan at Arena who follows 40 artists moves to Hall
- **THEN** no artist is unfollowed

#### Scenario: Failure while removing

- **WHEN** storing the new tier fails after the Follows to remove were chosen
- **THEN** no Follow is removed, the FollowPlan is unchanged, and a redelivered notice removes them and stores the tier
