# Spec Delta

## ADDED Requirements

### Requirement: Subscribe sells no paid tier in production while its payment mode is test

In the production environment, Subscribe SHALL fail with FailedPrecondition while the environment's payment mode is test, before anything is started or stored, because a test payment would give a fan a paid tier without paying. In live mode, and in every other environment, this rule SHALL NOT apply.

#### Scenario: Production in test mode

- **WHEN** a fan on LiveHouse subscribes to Hall in production while the payment mode is test
- **THEN** Subscribe fails with FailedPrecondition, no subscription is started and no FollowPlan is stored

#### Scenario: Production in live mode

- **WHEN** a fan on LiveHouse subscribes to Hall in production while the payment mode is live
- **THEN** the subscription is started

#### Scenario: Another environment in test mode

- **WHEN** a fan on LiveHouse subscribes to Hall outside production while the payment mode is test
- **THEN** the subscription is started

### Requirement: Subscribe passes on the fan's email address

After the FollowPlan with the provider customer id is stored, and before it answers, Subscribe SHALL read the fan (User.Get) and set the fan's email address on the customer record (FollowPlan.SetCustomerEmail), so the payment provider can write to the fan about payments. It SHALL NOT set the address of a customer whose id was not stored, because deleting the account could not remove it.

#### Scenario: Email address of the fan

- **WHEN** a fan on LiveHouse whose email address is fan@example.com subscribes to Hall
- **THEN** the FollowPlan is stored first, then the customer record gets the email address fan@example.com

#### Scenario: Customer id not stored

- **WHEN** the subscription is started and storing the FollowPlan fails
- **THEN** Subscribe fails and the payment provider gets no email address

### Requirement: Subscribe fails when the address cannot be set

When the fan cannot be read or the address cannot be set, Subscribe SHALL fail with that step's code. The started subscription SHALL stay, and a repeated Subscribe SHALL continue with it.

#### Scenario: Email address not set

- **WHEN** the payment provider cannot be reached when the address is set
- **THEN** Subscribe fails with Unavailable, and a repeated Subscribe returns the payment secret of the same subscription
