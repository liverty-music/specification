## ADDED Requirements

### Requirement: Never blocked by a purchase of the same stock

Create SHALL NOT wait for, or fail because of, a change running at the same time that counts sold, held or resold tickets of the same TicketStock but not the Ticket or Order being listed. Such changes are a checkout start or commit, a lottery or resale draw, an issuance of resold tickets and the cancellation of listings. The listing is stored, or refused for its own reasons, as if that change had run before or after it.

#### Scenario: Listing while resold tickets are issued
- **WHEN** a fan lists their Ticket while an issuance of resold tickets of the same TicketStock is running
- **THEN** the listing is stored, and neither call fails with Unavailable

#### Scenario: Listing while another fan commits a checkout
- **WHEN** a fan lists their Ticket while another fan's Checkout for the same TicketStock is committed
- **THEN** both succeed without either waiting for the other to finish
