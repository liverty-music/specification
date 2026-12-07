## ADDED Requirements

### Requirement: Never fails against a purchase of the same stock

Create SHALL NOT fail because a change of the same TicketStock runs at the same time. Such changes count sold, held or resold tickets of the stock: a checkout start or commit, a lottery or resale draw, an issuance of resold tickets, or a cancellation of listings. Create may wait for such a change to finish. The listing is then stored, or refused for its own reasons, as if that change had run entirely before or after it.

#### Scenario: Listing while resold tickets are issued
- **WHEN** a fan lists their Ticket while an issuance of resold tickets of the same TicketStock is running
- **THEN** the listing is stored, the issuance completes, and neither call fails with Unavailable

#### Scenario: Listing while another fan commits a checkout
- **WHEN** a fan lists their Ticket while another fan's Checkout for the same TicketStock is committed
- **THEN** both succeed
