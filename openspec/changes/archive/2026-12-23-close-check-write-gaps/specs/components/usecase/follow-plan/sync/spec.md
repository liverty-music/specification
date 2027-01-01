## MODIFIED Requirements

### Requirement: Sync stores the subscription's current state

Sync SHALL read the subscription (FollowPlan.GetSubscription) instead of trusting a notice's content. For a Pending subscription it SHALL change nothing. Otherwise it SHALL read the fan it names (User.Get). When the fan no longer exists, Sync SHALL end every subscription of the customer (FollowPlan.EndSubscriptions), so a payment made around the account's deletion is never renewed, and change nothing else. It SHALL then read the fan's FollowPlan (FollowPlan.GetByUserID; none means a new one) and store (FollowPlan.Upsert): for Active or PaymentFailed, the subscription's tier, status, next tier, period end time and ids; for Ended, tier LiveHouse, status Active, no next tier, no period end time and no provider subscription id, keeping the provider customer id. When the stored FollowPlan holds a different provider subscription id at Hall or Arena, Sync SHALL change nothing, and when this subscription is Active or PaymentFailed it SHALL also report the second paid subscription for manual review. A subscription that is not a plan subscription SHALL change nothing. A Sync that started SHALL run to its end, and a step that fails temporarily SHALL be tried again.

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

Syncs and tier changes of the same subscription SHALL run one after the other, and each Sync SHALL read the subscription after the one before it has finished, so the state stored last is the payment provider's latest, whatever order two notices are handled in. Syncs of two subscriptions of one fan SHALL store their results one after the other, each judged against the FollowPlan the other stored.

#### Scenario: Scheduled end and its withdrawal handled at once

- **WHEN** a notice that the Hall subscription will end and a notice that the end was withdrawn are handled at the same moment
- **THEN** the FollowPlan ends at Hall with no next tier

#### Scenario: Two subscriptions of one fan become paid at once
- **WHEN** notices that two subscriptions of one fan were paid are handled at the same moment
- **THEN** the FollowPlan holds one of them and the other is reported for manual review
