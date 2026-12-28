# Spec Delta

## ADDED Requirements

### Requirement: StartSubscription gives the payment provider the fan's email address

StartSubscription SHALL take the fan's email address and store it on the fan's customer record at the payment provider: when it creates the record, and, for a given provider customer id, before it returns or creates a subscription, so that a record without an address, or with an old one, gets the current one. The payment provider sends its emails about payments (a receipt, a failed renewal) to that address. When it refuses because the fan already pays, it SHALL leave the record as it is.

#### Scenario: Address on a new customer record

- **WHEN** StartSubscription is called with no provider customer id for a fan whose email address is fan@example.com
- **THEN** the created customer record has the email address fan@example.com

#### Scenario: Customer record without an address

- **GIVEN** the fan's customer record has no email address
- **WHEN** StartSubscription is called with that customer id, whether a pending subscription is returned or a new one is created
- **THEN** the customer record has the fan's email address

#### Scenario: Address when the fan already pays

- **GIVEN** the fan's customer has an active subscription
- **WHEN** StartSubscription is called with that customer id
- **THEN** it fails with FailedPrecondition and the customer record is unchanged
