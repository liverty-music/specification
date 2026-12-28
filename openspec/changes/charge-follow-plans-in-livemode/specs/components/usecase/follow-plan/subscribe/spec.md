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

Subscribe SHALL read the fan (User.Get) and start the subscription (FollowPlan.StartSubscription) with the fan's email address, so the payment provider can write to the fan about payments. When the fan cannot be read, Subscribe SHALL fail with that failure's code and start and store nothing.

#### Scenario: Email address of the fan

- **WHEN** a fan on LiveHouse whose email address is fan@example.com subscribes to Hall
- **THEN** the subscription is started with the email address fan@example.com

#### Scenario: Fan cannot be read

- **WHEN** User.Get fails with Unavailable
- **THEN** Subscribe fails with Unavailable, and no subscription is started and no FollowPlan is stored
