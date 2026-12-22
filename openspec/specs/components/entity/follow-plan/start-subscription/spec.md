# components/entity/follow-plan/start-subscription Specification

## Purpose
Starts a paid tier for a fan at the payment provider. The subscription waits for the fan's payment and takes effect only when the payment succeeds.

## Requirements

### Requirement: StartSubscription opens a subscription that waits for payment

StartSubscription SHALL, for the given fan and paid tier, create the fan's customer record at the payment provider when no provider customer id is given, and create a subscription to the tier's monthly price that is pending until the fan pays the first month. It SHALL return the provider customer id, the provider subscription id and the secret the fan's app uses to confirm the payment. The subscription SHALL carry the fan's user id so a later notice about it names the fan. An unpaid subscription SHALL lapse at the payment provider after 23 hours without charging the fan. It SHALL fail with InvalidArgument for LiveHouse and with Unavailable when the payment provider cannot be reached.

When a provider customer id is given, StartSubscription SHALL first look at that customer's subscriptions, so one fan never pays twice: when one is paid or being paid (active, or its renewal failed), it SHALL fail with FailedPrecondition and create nothing, because the fan already pays and the notice of it has not arrived yet; when one is pending at the same tier, it SHALL return that subscription and its payment secret instead of creating another; a pending one at another tier, and one left unpaid after its renewals failed (which the payment provider would make active again if its open invoice were paid later), SHALL be ended before the new one is created.

#### Scenario: Fan pays for the first time

- **WHEN** StartSubscription is called at Hall with no provider customer id
- **THEN** a customer record and a pending Hall subscription are created, and their ids and the payment secret are returned

#### Scenario: Returning customer

- **WHEN** StartSubscription is called at Arena with the fan's provider customer id
- **THEN** no customer record is created and the subscription belongs to the given customer

#### Scenario: Payment already made

- **GIVEN** the fan's customer has an active Hall subscription whose notice has not arrived yet
- **WHEN** StartSubscription is called at Hall or Arena with that customer id
- **THEN** it fails with FailedPrecondition and nothing is created

#### Scenario: Pending payment asked again

- **GIVEN** the fan's customer has a pending Hall subscription
- **WHEN** StartSubscription is called at Hall with that customer id
- **THEN** that subscription's ids and payment secret are returned and nothing is created

#### Scenario: Pending payment at another tier

- **GIVEN** the fan's customer has a pending Hall subscription
- **WHEN** StartSubscription is called at Arena with that customer id
- **THEN** the pending Hall subscription is ended and a pending Arena subscription is created

#### Scenario: Free tier

- **WHEN** StartSubscription is called at LiveHouse
- **THEN** it fails with InvalidArgument and nothing is created

#### Scenario: Provider unreachable

- **WHEN** the payment provider cannot be reached
- **THEN** StartSubscription fails with Unavailable
