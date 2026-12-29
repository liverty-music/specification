# components/entity/order/get-provider-refund Specification

## Purpose
Finds the refund the payment provider made from an Order's payment for one purpose (the Order's own refund, the refund of one accepted inquiry, or a refund made without the platform), including one made but not yet recorded, told apart from the other refunds of the same payment.

## Requirements

### Requirement: A refund of the payment, by purpose

GetProviderRefund SHALL take an Order and a purpose, the Order's own refund (a 中止 refund), the refund of one named Dispute, or a refund made at the payment provider without the platform (as by an admin in its dashboard, so it carries no purpose), and return the refund the payment provider made from the Order's captured payment for that purpose, matched on the purpose and the Dispute the refund carries, with its provider refund ID, amount and time, or report that there is none.

#### Scenario: Cancellation refund made, not recorded
- **WHEN** a 10000 yen Order's own refund of 10000 yen was made at the payment provider and the Order is still Paid
- **THEN** that refund is returned for the Order's own refund, with its amount 10000

#### Scenario: Only an inquiry refund
- **WHEN** the only refund from the Order's payment was made for an accepted inquiry
- **THEN** GetProviderRefund reports no refund for the Order's own refund, and returns that refund for the inquiry's Dispute

#### Scenario: Two accepted inquiries
- **WHEN** two partial inquiries of the Order were accepted and refunded
- **THEN** GetProviderRefund returns, for each Dispute, the refund made for that Dispute

### Requirement: Other purposes do not count and outside refunds are one

Refunds made for purposes other than the one GetProviderRefund is given, resale listings of the Order's Tickets included, SHALL NOT count. The refunds made from the Order's captured payment without the platform are returned as one: their total amount, with the latest one's provider refund ID and time.

#### Scenario: Refund made outside the platform
- **WHEN** an admin refunded 5000 yen of the Order's payment in the payment provider's dashboard, beside refunds the platform made
- **THEN** that refund is returned for a refund made without the platform, and for no other purpose

#### Scenario: Only a resale refund
- **WHEN** the only refund from the Order's payment was made for a resale listing of one of its Tickets
- **THEN** GetProviderRefund reports no refund for the Order's own refund

### Requirement: GetProviderRefund fails without a payment to look at

GetProviderRefund SHALL fail with FailedPrecondition when the Order has no captured payment, with NotFound when no Order has the id, and with Unavailable when the payment provider cannot be reached.

#### Scenario: Order without a captured payment
- **WHEN** GetProviderRefund is called for an Order with no captured payment
- **THEN** it fails with FailedPrecondition

#### Scenario: No Order for the refund lookup
- **WHEN** GetProviderRefund is called with an id no Order has
- **THEN** it fails with NotFound

#### Scenario: Provider unreachable for the refund lookup
- **WHEN** GetProviderRefund is called and the payment provider cannot be reached
- **THEN** it fails with Unavailable
