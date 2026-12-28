# components/usecase/follow-plan/subscribe Specification

## Purpose
FollowPlanUseCase.Subscribe starts paying for Hall or Arena for a fan on LiveHouse and returns what the fan's app needs to take the first payment. The tier changes only when the payment provider reports the payment (FollowPlanUseCase.Sync).

## Requirements

### Requirement: Subscribe starts a paid tier for a LiveHouse fan

Subscribe SHALL read the fan's FollowPlan (FollowPlan.GetByUserID; none means a new one at LiveHouse) and fail with FailedPrecondition when its tier is already Hall or Arena, because a paying fan changes tier with SetTier. It SHALL fail with InvalidArgument for LiveHouse. Otherwise it SHALL start the subscription (FollowPlan.StartSubscription) with the fan's provider customer id when one is stored. When the fan had no FollowPlan, or one without a provider customer id, Subscribe SHALL store it at LiveHouse with the returned provider customer id (FollowPlan.Upsert) before answering, so a later payment reuses that customer. It SHALL return the payment secret. Subscribe SHALL run one after the other with the fan's other Subscribe calls and with every other change of the fan's FollowPlan, from reading the FollowPlan to storing it, so a second Subscribe of the fan, such as a repeated tap, starts with the provider customer id the first one stored and the payment provider sees one customer. A failure of any step SHALL be returned with its own code; a subscription started before a failure lapses unpaid.

#### Scenario: First payment

- **WHEN** a fan with no FollowPlan subscribes to Hall
- **THEN** a pending Hall subscription is started, a FollowPlan at LiveHouse with the provider customer id is stored, and the payment secret is returned

#### Scenario: Paying again after ending a plan

- **WHEN** a fan whose FollowPlan is at LiveHouse with a provider customer id subscribes to Arena
- **THEN** the subscription is started for that customer and no customer record is created

#### Scenario: Subscribe twice at once

- **WHEN** a fan with no FollowPlan sends Subscribe for Hall twice at the same time
- **THEN** one provider customer is created, and the second Subscribe starts with it

#### Scenario: Already paying

- **WHEN** a fan at Hall calls Subscribe for Arena
- **THEN** Subscribe fails with FailedPrecondition and nothing is started

#### Scenario: Provider unreachable

- **WHEN** the payment provider cannot be reached
- **THEN** Subscribe fails with Unavailable and nothing is stored
