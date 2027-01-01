# components/entity/card-authorization/create Specification

## Purpose
Opens a CardAuthorization in yen for the amount of one purchase, a LotteryEntry, a Checkout or a ResaleEntry, one for each Checkout and a new one for each call for a LotteryEntry or a ResaleEntry, and returns it with the secret the fan's browser uses to complete card authentication; nothing is charged.

## Requirements

### Requirement: CardAuthorization.Create takes the purchase and the amount

CardAuthorization.Create SHALL take the purchase it is for and an amount in whole yen. The purchase is a Checkout, with its Order's user, TicketStock and ticket count; a lottery entry, given by its user, Lottery TicketSale, TicketStock, ticket count and optional ReferralCode; or a resale entry, given by its user, TicketStock, ticket count and optional ReferralCode.

#### Scenario: Resale entry authorized
- **WHEN** CardAuthorization.Create is called for a resale entry of 2 tickets of a TicketStock priced 5000 yen
- **THEN** a Pending 10000 yen card authorization carrying the resale entry, the fan, the TicketStock and the count 2 is opened, and nothing is charged

### Requirement: CardAuthorization.Create opens a Pending authorization without charging

CardAuthorization.Create SHALL open a Pending CardAuthorization for the given amount that carries the given purchase and charges nothing until CardAuthorization.Capture runs, and that asks the card issuer to authenticate the cardholder (3D Secure) for every card that supports it, so the fan confirms the payment with their card issuer before it is authorized. It SHALL return the CardAuthorization and its card authorization secret, which SHALL NOT be stored.

#### Scenario: Card authorization opened
- **WHEN** CardAuthorization.Create is called for a 6000 yen Checkout
- **THEN** a Pending 6000 yen card authorization carrying the Checkout is opened, it and its card authorization secret are returned, and nothing is charged

#### Scenario: Authentication asked for every card
- **WHEN** CardAuthorization.Create is called for a Checkout paid with a debit card that supports 3D Secure
- **THEN** the opened card authorization asks the card issuer to authenticate the cardholder

### Requirement: A repeated Checkout keeps its card authorization, an entry gets a new one

Repeating CardAuthorization.Create for the same Checkout SHALL return the same CardAuthorization and open no second one; each call for a lottery entry or a resale entry SHALL open a new one.

#### Scenario: Retried after a lost response
- **WHEN** CardAuthorization.Create is called again for the same Checkout
- **THEN** the same card authorization is returned and no second one is opened

#### Scenario: Lottery entry authorized again
- **WHEN** CardAuthorization.Create is called for a lottery entry of 2 tickets and then of 3 tickets of the same fan, sale and TicketStock
- **THEN** two card authorizations are opened, each carrying its own ticket count

### Requirement: CardAuthorization.Create refuses a non-positive amount

CardAuthorization.Create SHALL fail with InvalidArgument when the amount is zero or negative, and with Unavailable when the payment provider cannot be reached.

#### Scenario: Non-positive amount
- **WHEN** CardAuthorization.Create is called with an amount of zero or less
- **THEN** it fails with InvalidArgument and no card authorization is opened

#### Scenario: Payment provider unavailable
- **WHEN** the payment provider cannot be reached
- **THEN** CardAuthorization.Create fails with Unavailable
