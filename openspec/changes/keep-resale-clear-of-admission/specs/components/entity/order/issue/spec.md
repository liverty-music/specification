## MODIFIED Requirements

### Requirement: Issue a won resale entry's Order with its listings

When the Order's source is a Won ResaleEntry, Issue SHALL also, in the same indivisible step as making the Order Paid with its Tickets and Settlement: make each ResaleListing allocated to the entry Sold with the time of issuance, make the Ticket of each Voided, and have the Settlement of each Order those Tickets came from give up the share of its resold tickets. It SHALL announce each listing it makes Sold as sold (ResaleListing.Sold), carrying the listing as Sold, together with the rest of the change. For a source ResaleEntry that is not Won, Issue SHALL fail with FailedPrecondition and change nothing.

#### Scenario: Order issued from a won resale entry

- **WHEN** Issue is called with an Order of 1 Ticket whose source is a Won ResaleEntry allocated a listing of another fan's Ticket, from that fan's Order of 2 Tickets with a Held split of 9500 yen
- **THEN** the Order is Paid with its Ticket and Settlement, the listing is Sold and announced as sold, the other fan's Ticket is Voided and their Order's split is 4750 yen

#### Scenario: Entry no longer won

- **WHEN** the source ResaleEntry is Lost
- **THEN** Issue fails with FailedPrecondition and nothing changes

## ADDED Requirements

### Requirement: Issue refuses a listing that is no longer valid

For an Order whose source is a Won ResaleEntry, Issue SHALL fail with FailedPrecondition, changing nothing, when one of the entry's listings is not allocated to it or the Ticket of one of them has an admit time, so a seat whose Ticket was admitted is never issued to another fan.

#### Scenario: Listed ticket already admitted

- **WHEN** the Ticket of a listing allocated to the Won ResaleEntry has an admit time
- **THEN** Issue fails with FailedPrecondition, the Order stays Pending, no Ticket is stored and the listing is not Sold
