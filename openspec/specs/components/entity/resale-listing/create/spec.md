# components/entity/resale-listing/create Specification

## Purpose
Stores a new Listed ResaleListing for a fan's Ticket, so that the Ticket can be offered at most once at a time.

## Requirements

### Requirement: One open listing per ticket

Create SHALL store a Listed ResaleListing with the given Ticket, its Order, user, TicketStock, price and create time, and return it. A Ticket whose earlier listing was Withdrawn or Cancelled, or expired, SHALL be listable again. It SHALL fail with NotFound when no Ticket has the id.

#### Scenario: First listing
- **WHEN** Create is called for an Issued, not admitted Ticket without a listing
- **THEN** a Listed ResaleListing with the Ticket's TicketStock and its SeatType's price is stored and returned

#### Scenario: Listed again after withdrawing
- **WHEN** the Ticket's only earlier listing is Withdrawn
- **THEN** Create stores a new Listed listing

### Requirement: Create checks and stores a listing in one step

Checking and storing SHALL be one indivisible step: Create SHALL fail with AlreadyExists when the given Ticket already has a Listed listing, and with FailedPrecondition when the Ticket is not listable at that moment (Ticket, "Listable for resale") because it is not Issued or has an admit time, storing nothing in both cases.

#### Scenario: Listed twice
- **WHEN** two Create calls for the same Ticket run at the same time
- **THEN** one stores a listing and the other fails with AlreadyExists

#### Scenario: Ticket voided meanwhile
- **WHEN** the Ticket was Voided by a refund just before Create
- **THEN** Create fails with FailedPrecondition and stores nothing

### Requirement: Refused while the payment is disputed

Create SHALL fail with FailedPrecondition, listing nothing, while the Ticket's Order is disputed (an open or unsettled Dispute) when the listing would be stored, because the Ticket of a disputed Order is not listable (Ticket, "Listable for resale"): the check and the insert are one atomic step, so a Dispute recorded at the same moment is either seen or recorded after the listing, in which case the Dispute's response cancels it.

#### Scenario: Ticket of a disputed order
- **WHEN** Create is called for an Issued Ticket whose Order has an Open Dispute
- **THEN** it fails with FailedPrecondition and nothing is listed

#### Scenario: Dispute won
- **WHEN** Create is called for an Issued Ticket whose Order's only Dispute is Won
- **THEN** the listing is stored

### Requirement: Never fails against a purchase of the same stock

Create SHALL NOT fail because a change of the same TicketStock runs at the same time. Such changes count sold, held or resold tickets of the stock: a checkout start or commit, a lottery or resale draw, an issuance of resold tickets, or a cancellation of listings. Create may wait for such a change to finish. The listing is then stored, or refused for its own reasons, as if that change had run entirely before or after it.

#### Scenario: Listing while resold tickets are issued
- **WHEN** a fan lists their Ticket while an issuance of resold tickets of the same TicketStock is running
- **THEN** the listing is stored, the issuance completes, and neither call fails with Unavailable

#### Scenario: Listing while another fan commits a checkout
- **WHEN** a fan lists their Ticket while another fan's Checkout for the same TicketStock is committed
- **THEN** both succeed
