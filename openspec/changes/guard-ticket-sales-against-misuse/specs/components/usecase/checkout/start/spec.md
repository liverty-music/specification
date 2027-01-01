## MODIFIED Requirements

### Requirement: Start needs an existing TicketStock of a published event

Start SHALL take the calling fan, a TicketStock, a ticket count, an optional ReferralCode and the current time:
- It SHALL read the TicketStock with TicketStock.Get, failing with NotFound when it does not exist.
- It SHALL fail with FailedPrecondition when Event.IsEventOnSale reports false for the stock's event, as for a 中止 (cancelled) concert or a deactivated Organizer.

#### Scenario: Concert cancelled
- **WHEN** the event's concert was cancelled after the sale opened
- **THEN** Start fails with FailedPrecondition and nothing is held

#### Scenario: Organizer deactivated
- **WHEN** the Organizer of a PUBLISHED event was deactivated and a fan starts a checkout for it
- **THEN** Start fails with FailedPrecondition and nothing is held
