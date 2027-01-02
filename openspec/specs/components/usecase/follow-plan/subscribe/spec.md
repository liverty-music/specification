# components/usecase/follow-plan/subscribe Specification

## Purpose
FollowPlanUseCase.Subscribe starts paying for Hall or Arena for a fan on LiveHouse and returns what the fan's app needs to take the first payment: the payment secret, which it reads with FollowPlan.GetSubscription. The tier changes only when the payment provider reports the payment (FollowPlanUseCase.Sync).

```mermaid
sequenceDiagram
autonumber
participant UC as FollowPlanUseCase.Subscribe
participant FollowPlan
participant User
UC->>User: Get
break email not verified
  Note over UC: FailedPrecondition
end
UC->>FollowPlan: GetByUserID
break tier is Hall or Arena
  Note over UC: FailedPrecondition
end
rect rgba(128, 128, 128, 0.15)
  Note over UC: after the fan's other Subscribe calls and UserUseCase.ApplyEmailChange, without a lock while the payment provider answers
  UC->>FollowPlan: GetByUserID
  break tier became Hall or Arena
    Note over UC: FailedPrecondition
  end
  UC->>FollowPlan: StartSubscription
  opt no provider customer id was stored
    UC->>FollowPlan: Upsert
  end
  UC->>User: Get
  UC->>FollowPlan: SetCustomerEmail
end
break the steps above take longer than 8 seconds
  Note over UC: Unavailable, and the steps go on
end
UC->>FollowPlan: GetSubscription
Note over UC: return the payment secret
```

## Requirements

### Requirement: Subscribe starts a paid tier for a LiveHouse fan

When the fan's FollowPlan is at LiveHouse (none means a new one) and the requested tier is not LiveHouse, Subscribe SHALL start the subscription (FollowPlan.StartSubscription) with the fan's provider customer id when one is stored. When the fan had no FollowPlan, or one without a provider customer id, Subscribe SHALL store it at LiveHouse with the returned provider customer id (FollowPlan.Upsert) before answering, so a later payment reuses that customer. It SHALL return the payment secret.

#### Scenario: First payment

- **WHEN** a fan with no FollowPlan subscribes to Hall
- **THEN** a pending Hall subscription is started, a FollowPlan at LiveHouse with the provider customer id is stored, and the payment secret is returned

#### Scenario: Paying again after ending a plan

- **WHEN** a fan whose FollowPlan is at LiveHouse with a provider customer id subscribes to Arena
- **THEN** the subscription is started for that customer and no customer record is created

### Requirement: Subscribe refuses a paying fan and the LiveHouse tier

Subscribe SHALL read the fan's FollowPlan (FollowPlan.GetByUserID; none means a new one at LiveHouse) and fail with FailedPrecondition when its tier is already Hall or Arena, because a paying fan changes tier with SetTier. It SHALL fail with InvalidArgument for LiveHouse.

#### Scenario: Already paying

- **WHEN** a fan at Hall calls Subscribe for Arena
- **THEN** Subscribe fails with FailedPrecondition and nothing is started

### Requirement: A fan's Subscribe calls run one after the other

Subscribe SHALL run one after the other with the fan's other Subscribe calls and with a change of the fan's email at the payment provider, so a second Subscribe, such as a repeated tap, starts with the provider customer id the first one stored. Other changes of the FollowPlan MAY happen while it waits for the payment provider; Subscribe SHALL read the FollowPlan again just before it starts the subscription, and SHALL never overwrite such a change.

#### Scenario: Subscribe twice at once

- **WHEN** a fan with no FollowPlan sends Subscribe for Hall twice at the same time
- **THEN** one provider customer is created, and the second Subscribe starts with it

#### Scenario: Plan became active meanwhile

- **WHEN** a fan's first payment for Hall is completed while their second Subscribe waits for its turn
- **THEN** the second Subscribe fails with FailedPrecondition and starts nothing

### Requirement: A failed Subscribe step is returned with its own code

A failure of any step of Subscribe SHALL be returned with its own code; a subscription started before a failure lapses unpaid.

#### Scenario: Provider unreachable

- **WHEN** the payment provider cannot be reached
- **THEN** Subscribe fails with Unavailable and nothing is stored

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

### Requirement: Subscribe needs a verified email

Subscribe SHALL read the fan (User.Get) before anything is started or stored and SHALL fail with FailedPrecondition when the fan's email is not verified, because the payment provider writes to that address about payments.

#### Scenario: Email not verified

- **WHEN** a fan on LiveHouse whose email is not verified subscribes to Hall
- **THEN** Subscribe fails with FailedPrecondition, no subscription is started and the payment provider gets no email address

#### Scenario: Email verified

- **WHEN** the same fan verifies the email and subscribes again
- **THEN** the subscription is started

### Requirement: An address changed during Subscribe is not overwritten

Reading the fan's email and setting it on the customer record SHALL NOT overlap with UserUseCase.ApplyEmailChange doing the same for that fan, so the customer record ends with the latest email.

#### Scenario: Email changed while Subscribe runs

- **WHEN** the fan's email changes to `new@example.com` between Subscribe storing the FollowPlan and setting the email address
- **THEN** the customer record ends with `new@example.com`

### Requirement: Subscribe waits at most 8 seconds for the payment provider

Once its checks have passed, Subscribe SHALL start the subscription, store the provider customer id and set the email address in the background, and SHALL wait at most 8 seconds for that, because the fan's app gives up after 10. When it takes longer, Subscribe SHALL fail with Unavailable while the background work goes on, and a repeated Subscribe SHALL continue with the same subscription.

#### Scenario: Payment provider answers late

- **WHEN** the payment provider takes 20 seconds to start the subscription, and the fan sends Subscribe again after that
- **THEN** the first Subscribe fails with Unavailable after 8 seconds, and the second returns the payment secret of the same subscription

### Requirement: Subscribe returns only a secret that can still be paid

After the background work has ended, Subscribe SHALL read the subscription (FollowPlan.GetSubscription) and return its payment secret. When the subscription no longer waits for a payment, Subscribe SHALL fail with FailedPrecondition.

#### Scenario: Paid in the meantime

- **WHEN** the fan makes the first payment in another tab before Subscribe reads the subscription
- **THEN** Subscribe fails with FailedPrecondition and returns no payment secret
