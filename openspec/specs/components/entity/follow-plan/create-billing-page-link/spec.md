# components/entity/follow-plan/create-billing-page-link Specification

## Purpose
Makes a short-lived link to the payment provider's billing page, where a paying fan updates their card and reads their receipts.

## Requirements

### Requirement: CreateBillingPageLink returns a link for one customer

CreateBillingPageLink SHALL return a link to the payment provider's billing page for the given provider customer id, which lets the fan update the saved card and read past receipts, and leads back to the given return address. The page SHALL NOT let the fan change or end the plan. It SHALL fail with NotFound for an unknown customer and with Unavailable when the payment provider cannot be reached.

#### Scenario: Paying fan

- **WHEN** CreateBillingPageLink is called with the fan's provider customer id
- **THEN** it returns a billing page link that returns to the given address

#### Scenario: Unknown customer

- **WHEN** the provider customer id is unknown
- **THEN** CreateBillingPageLink fails with NotFound
