## ADDED Requirements

### Requirement: Removal ends a paid plan

When the User's FollowPlan (FollowPlan.GetByUserID) is at Hall or Arena, the removal SHALL end its subscription (FollowPlan.EndSubscription) at once, without refunding the rest of the period, before removing the User through User.Delete. When the subscription cannot be ended, the removal SHALL stop with that failure's code and remove nothing; a later Delete tries again and finds the subscription already ended. A User with no FollowPlan, or one at LiveHouse, is removed without calling the payment provider.

#### Scenario: Fan at Arena deletes the account

- **WHEN** a fan at Arena with 10 days left in the period deletes the account
- **THEN** the subscription ends at once with no refund and the User is removed

#### Scenario: Payment provider unreachable

- **WHEN** a fan at Hall deletes the account and the payment provider cannot be reached
- **THEN** Delete fails with Unavailable and the User remains

#### Scenario: Fan who never paid

- **WHEN** a fan with no FollowPlan deletes the account
- **THEN** the User is removed and the payment provider is not called
