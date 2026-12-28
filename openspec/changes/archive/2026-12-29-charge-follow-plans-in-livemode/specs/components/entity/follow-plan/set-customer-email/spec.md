# components/entity/follow-plan/set-customer-email Specification

## Purpose
Gives the payment provider the address it writes to about a fan's payments, such as a receipt or a failed renewal.

## ADDED Requirements

### Requirement: SetCustomerEmail stores the address on the customer record

SetCustomerEmail SHALL store the given email address on the customer record of the given provider customer id, replacing an older one. It SHALL fail with NotFound for an unknown customer and with Unavailable when the payment provider cannot be reached. Setting the same address again SHALL succeed.

#### Scenario: Address set

- **WHEN** SetCustomerEmail is called with a customer whose record has no address and fan@example.com
- **THEN** the customer record has the email address fan@example.com

#### Scenario: Unknown customer

- **WHEN** the payment provider knows no such customer
- **THEN** SetCustomerEmail fails with NotFound

#### Scenario: Provider unreachable

- **WHEN** the payment provider cannot be reached
- **THEN** SetCustomerEmail fails with Unavailable
