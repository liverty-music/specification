## MODIFIED Requirements

### Requirement: A held Checkout of an unpublished event is not placed

While the Checkout that Place takes is Held, Place SHALL fail with FailedPrecondition, changing nothing, when Event.IsEventOnSale reports false for the event of the Checkout's Order's TicketStock, read with TicketStock.Get, as for a 中止 (cancelled) concert or a deactivated Organizer.

#### Scenario: Concert cancelled during the checkout
- **WHEN** the concert is cancelled while a fan's hold lasts and the fan then places the order
- **THEN** Place fails with FailedPrecondition, the Checkout stays Held and nothing is charged

#### Scenario: Organizer deactivated
- **WHEN** the Organizer of a PUBLISHED event was deactivated and a fan who still holds tickets places the order
- **THEN** Place fails with FailedPrecondition and nothing is charged
