## ADDED Requirements

### Requirement: Removal ends a paid plan

When the User's FollowPlan (FollowPlan.GetByUserID) has a provider customer id, the removal SHALL end every subscription of that customer at once (FollowPlan.EndSubscriptions), without refunding the rest of a period, before removing the User through User.Delete. This covers a paid plan, a payment not yet reported, and a second subscription. When the subscriptions cannot be ended, the removal SHALL stop with that failure's code and remove nothing; a later Delete tries again and finds them already ended. A User with no FollowPlan, or one without a provider customer id, is removed without calling the payment provider.

#### Scenario: Fan at Arena deletes the account

- **WHEN** a fan at Arena with 10 days left in the period deletes the account
- **THEN** the subscription ends at once with no refund and the User is removed

#### Scenario: Payment provider unreachable

- **WHEN** a fan at Hall deletes the account and the payment provider cannot be reached
- **THEN** Delete fails with Unavailable and the User remains

#### Scenario: Payment not yet reported

- **WHEN** a fan whose FollowPlan is still at LiveHouse has just paid for Hall and deletes the account before the payment is reported
- **THEN** the Hall subscription ends at once and the User is removed

#### Scenario: Fan who never paid

- **WHEN** a fan with no FollowPlan deletes the account
- **THEN** the User is removed and the payment provider is not called
