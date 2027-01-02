## ADDED Requirements

### Requirement: The removal leaves no email address at the payment provider

After a removal, the fan's customer record at the payment provider SHALL have no email address, also when work that gives that record the fan's email was under way while the User was removed. The removal SHALL NOT wait for such work: after User.Delete succeeded, it SHALL end the customer's subscriptions and unset the address once more (FollowPlan.EndSubscriptions), in order after that work. Work of a removed fan that had not yet started SHALL send nothing to the payment provider.

#### Scenario: Email change applied during the deletion

- **WHEN** a fan's changed email is being given to the customer record while the fan's account is deleted
- **THEN** the User is removed without waiting for it, and the customer record ends with no email address

#### Scenario: Subscribe during the deletion

- **WHEN** a fan's Subscribe is giving the fan's email to the customer record while the account is deleted
- **THEN** the customer record ends with no email address

#### Scenario: Subscribe waiting behind the deletion

- **WHEN** a fan's Subscribe runs only after the fan's account was removed
- **THEN** nothing is sent to the payment provider
