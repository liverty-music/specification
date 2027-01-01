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
Note over UC: Syncs and tier changes of one subscription run one after the other
UC->>FollowPlan: GetSubscription
UC->>User: Get
break fan no longer exists
  UC->>FollowPlan: EndSubscriptions
end
break Pending
  Note over UC: succeed, change nothing
end
Note over UC: from here to the end, one change of the fan's FollowPlan at a time
UC->>FollowPlan: GetByUserID
break another paid subscription is stored
  Note over UC: succeed, change nothing
  opt this subscription is Active or PaymentFailed
    Note over UC: report the second paid subscription for manual review
  end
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

For a plan subscription that is not Pending and whose fan exists, Sync SHALL read the fan's FollowPlan (FollowPlan.GetByUserID; none means a new one) and, unless it holds a different provider subscription id at Hall or Arena, store (FollowPlan.Upsert): for Active or PaymentFailed, the subscription's tier, status, next tier, period end time and ids; for Ended, tier LiveHouse, status Active, no next tier, no period end time and no provider subscription id, keeping the provider customer id.

#### Scenario: First payment completed

- **WHEN** the fan's Hall subscription becomes Active and the fan's FollowPlan is at LiveHouse
- **THEN** the FollowPlan is at Hall with the subscription's period end time

#### Scenario: Renewal failing

- **WHEN** the subscription is PaymentFailed
- **THEN** the FollowPlan keeps its tier and its status is PaymentFailed

#### Scenario: Downgrade scheduled

- **WHEN** the fan's Arena subscription is scheduled to move to Hall
- **THEN** the FollowPlan is at Arena with next tier Hall

### Requirement: Sync reads the subscription and runs to its end

Sync SHALL read the subscription (FollowPlan.GetSubscription) instead of trusting a notice's content, and store nothing when its fan no longer exists. For a Pending subscription it SHALL store nothing. A subscription that is not a plan subscription SHALL change nothing. A Sync that started SHALL run to its end, and a step that fails temporarily SHALL be tried again.

#### Scenario: Notice for a pending subscription

- **WHEN** Sync runs for a subscription the fan has not paid yet
- **THEN** nothing changes

#### Scenario: Notices out of order

- **WHEN** a notice that the subscription was created arrives after the notice that it was paid
- **THEN** the FollowPlan is at the paid tier either way

#### Scenario: Fan deleted

- **WHEN** the subscription is Active and names a fan who no longer exists
- **THEN** every subscription of the customer is ended and Sync succeeds

### Requirement: Sync never replaces one paid subscription with another

When the stored FollowPlan holds a different provider subscription id at Hall or Arena, Sync SHALL change nothing, and when the subscription it read is Active or PaymentFailed it SHALL also report the second paid subscription for manual review.

#### Scenario: Old subscription ends after a new one is paid

- **WHEN** the fan's FollowPlan holds an Active Arena subscription and Sync runs for an earlier subscription of the fan that has Ended
- **THEN** the FollowPlan stays at Arena

#### Scenario: Second paid subscription

- **WHEN** the fan's FollowPlan holds an Active Hall subscription and Sync runs for another Active subscription of the same fan
- **THEN** the FollowPlan is unchanged and the second subscription is reported for manual review

### Requirement: Syncs for one fan run one at a time on the latest state

Syncs and tier changes of the same subscription SHALL run one after the other, and each Sync SHALL read the subscription after the one before it has finished, so the state stored last is the payment provider's latest, whatever order two notices are handled in. Syncs of two subscriptions of one fan SHALL store their results one after the other, each judged against the FollowPlan the other stored.

#### Scenario: Scheduled end and its withdrawal handled at once

- **WHEN** a notice that the Hall subscription will end and a notice that the end was withdrawn are handled at the same moment
- **THEN** the FollowPlan ends at Hall with no next tier

#### Scenario: Two subscriptions of one fan become paid at once
- **WHEN** notices that two subscriptions of one fan were paid are handled at the same moment
- **THEN** the FollowPlan holds one of them and the other is reported for manual review

### Requirement: A lower limit removes the follows not kept

When the follow limit of the tier Sync is about to store is lower than the limit of the stored tier, Sync SHALL read the fan's Follows (Follow.ListByUser), remove each Follow that the FollowPlan entity rule "Follows kept under a lower limit" does not keep for the new limit and the stored kept artist ids (Follow.Unfollow), and clear the kept artist ids (FollowPlan.SetKeptArtists).

#### Scenario: Plan ends with picks

- **WHEN** a fan at Hall who follows 45 artists and picked 30 has the subscription end
- **THEN** the 15 artists not picked are unfollowed, the picks are cleared, and the FollowPlan is at LiveHouse

#### Scenario: Payment failed for good

- **WHEN** a fan at Arena who follows 80 artists and picked none has the subscription end after failed renewals
- **THEN** the 30 Follows with the highest hype levels remain and the other 50 are unfollowed

#### Scenario: Within the new limit

- **WHEN** a fan at Arena who follows 40 artists moves to Hall
- **THEN** no artist is unfollowed

### Requirement: Removing follows and storing the lower tier take effect together

When Sync stores a tier with a lower follow limit, the removals of Follows, the clearing of the kept artist ids and storing the new tier SHALL take effect together or not at all, and one after the other with the fan's follows, so a follow made while Sync runs is counted against the new limit.

#### Scenario: Failure while removing

- **WHEN** storing the new tier fails after the Follows to remove were chosen
- **THEN** no Follow is removed and the FollowPlan is unchanged until Sync tries the step again, which removes them and stores the tier; when Sync fails for good, the payment provider's next notice about the subscription runs it again

### Requirement: Sync cleans up after a deleted fan

Sync SHALL read the fan the subscription names (User.Get), whatever the subscription's state. When the fan no longer exists, Sync SHALL end every subscription of the customer (FollowPlan.EndSubscriptions), so a payment made around the account's deletion is never renewed and the customer record keeps no email address, and change nothing else.

#### Scenario: Fan deleted before paying

- **WHEN** the subscription is Pending, or lapsed unpaid, and names a fan who no longer exists
- **THEN** every subscription of the customer is ended, the customer record has no email address and Sync succeeds
