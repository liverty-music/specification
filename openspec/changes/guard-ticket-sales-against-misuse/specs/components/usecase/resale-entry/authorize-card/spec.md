## MODIFIED Requirements

### Requirement: AuthorizeCard needs a TicketStock whose resale is open

AuthorizeCard SHALL read the given TicketStock with TicketStock.Get, failing with NotFound when it does not exist, and fail with FailedPrecondition when its resale is not open at the current time or Event.IsEventOnSale reports false for its event, as for a 中止 (cancelled) concert or a deactivated Organizer.

#### Scenario: Not sold out
- **WHEN** the stock is not sold out
- **THEN** AuthorizeCard fails with FailedPrecondition and no card authorization is opened

#### Scenario: Organizer deactivated
- **WHEN** the Organizer of a PUBLISHED event was deactivated and a fan authorizes a card for a resale entry
- **THEN** AuthorizeCard fails with FailedPrecondition and no card authorization is opened
