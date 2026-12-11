## ADDED Requirements

### Requirement: Removal ends a paid plan

When the User's FollowPlan (FollowPlan.GetByUserID) has a provider customer id, the removal SHALL, before its check of the blockers and the removal of the User through User.Delete, which stay together with no blocker created between them, end every subscription of that customer at once (FollowPlan.EndSubscriptions), without refunding the rest of a period. This covers a paid plan, a payment not yet reported, and a second subscription. It is a step of the removal like the others: a failure with Unavailable or DeadlineExceeded is tried again until 24 hours after the removal started, another failure ends the removal without removing the User and is reported to an admin, and a retry finds the subscriptions already ended. When a blocker appears after the subscriptions were ended, the User remains without a paid plan and an admin is told, as for any removal that ends without removing the User. A User with no FollowPlan, or one without a provider customer id, is removed without calling the payment provider.

#### Scenario: Fan at Arena deletes the account

- **WHEN** a fan at Arena with 10 days left in the period deletes the account
- **THEN** the subscription ends at once with no refund and the User is removed

#### Scenario: Payment provider down for a minute

- **WHEN** a fan at Hall deletes the account and ending the subscription fails with Unavailable for 1 minute and then succeeds
- **THEN** the subscription ends and the User is removed, without anyone calling Delete again

#### Scenario: Payment not yet reported

- **WHEN** a fan whose FollowPlan is still at LiveHouse has just paid for Hall and deletes the account before the payment is reported
- **THEN** the Hall subscription ends at once and the User is removed

#### Scenario: Fan who never paid

- **WHEN** a fan with no FollowPlan deletes the account
- **THEN** the User is removed and the payment provider is not called
