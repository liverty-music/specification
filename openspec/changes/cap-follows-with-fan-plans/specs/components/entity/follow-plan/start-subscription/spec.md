## Purpose

Starts a paid tier for a fan at the payment provider. The subscription waits for the fan's payment and takes effect only when the payment succeeds.

## ADDED Requirements

### Requirement: StartSubscription opens a subscription that waits for payment

StartSubscription SHALL, for the given fan and paid tier, create the fan's customer record at the payment provider when no provider customer id is given, and create a subscription to the tier's monthly price that is pending until the fan pays the first month. It SHALL return the provider customer id, the provider subscription id and the secret the fan's app uses to confirm the payment. The subscription SHALL carry the fan's user id so a later notice about it names the fan. An unpaid subscription SHALL lapse at the payment provider after 23 hours without charging the fan. It SHALL fail with InvalidArgument for LiveHouse and with Unavailable when the payment provider cannot be reached.

#### Scenario: Fan pays for the first time

- **WHEN** StartSubscription is called at Hall with no provider customer id
- **THEN** a customer record and a pending Hall subscription are created, and their ids and the payment secret are returned

#### Scenario: Returning customer

- **WHEN** StartSubscription is called at Arena with the fan's provider customer id
- **THEN** no customer record is created and the subscription belongs to the given customer

#### Scenario: Free tier

- **WHEN** StartSubscription is called at LiveHouse
- **THEN** it fails with InvalidArgument and nothing is created

#### Scenario: Provider unreachable

- **WHEN** the payment provider cannot be reached
- **THEN** StartSubscription fails with Unavailable
