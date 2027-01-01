## MODIFIED Requirements

### Requirement: Delete's outcome is shown

When Delete succeeds, the screen SHALL close the dialog, remove the Organizer from the list and return the detail to its no-selection state. When Delete fails with FailedPrecondition, the screen SHALL close the dialog, keep the Organizer listed and selected, and show `This organizer cannot be deleted while it has a paid order, a settlement that is not reversed, a purchase in progress, or a payout account.`, whatever reason the server gives. Any other failure SHALL be shown as an error with the Organizer kept.

#### Scenario: Delete succeeds

- **WHEN** Delete succeeds for the selected Organizer
- **THEN** it is no longer listed and the detail asks the admin to select an Organizer

#### Scenario: Delete blocked by an order

- **WHEN** Delete fails with FailedPrecondition because an Event of the Organizer has a Paid Order
- **THEN** the Organizer stays listed and selected, and the detail shows `This organizer cannot be deleted while it has a paid order, a settlement that is not reversed, a purchase in progress, or a payout account.` and not the server's message

#### Scenario: Delete fails otherwise

- **WHEN** Delete fails with Internal
- **THEN** the Organizer stays listed and selected, and the detail shows `Failed to delete the organizer.`

## ADDED Requirements

### Requirement: A deletion that is still running is shown as such

When Delete fails with Unavailable, because the deletion is still running, the screen SHALL keep the Organizer listed and say so.

#### Scenario: Delete still running

- **WHEN** Delete fails with Unavailable
- **THEN** the Organizer stays listed and selected, and the detail shows `The organizer is still being deleted. Reload in a moment to see whether it is gone.`
