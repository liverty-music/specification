## MODIFIED Requirements

### Requirement: AuthorizeCard checks the input and then the window

Once it has read the sale and the stock, AuthorizeCard SHALL fail, in this order:
- with InvalidArgument when the count is below 1, or the full name or phone number is missing or breaks the User's personal details rule, and with FailedPrecondition when the count is above the event's per-account limit;
- with FailedPrecondition when the sale's window is not open at the current time, or when Event.IsEventOnSale reports false for the stock's event.

#### Scenario: Window closed
- **WHEN** the fan authorizes their card at or after the sale's end time
- **THEN** AuthorizeCard fails with FailedPrecondition and no card authorization is opened

#### Scenario: Concert cancelled
- **WHEN** the stock's event was cancelled while the sale's window is open
- **THEN** AuthorizeCard fails with FailedPrecondition and no card authorization is opened

#### Scenario: Count over the limit
- **WHEN** the fan requests 5 tickets and the event's per-account limit is 4
- **THEN** AuthorizeCard fails with FailedPrecondition and no card authorization is opened

#### Scenario: Missing identity details
- **WHEN** the full name or the phone number is empty
- **THEN** AuthorizeCard fails with InvalidArgument and no card authorization is opened

#### Scenario: Organizer deactivated
- **WHEN** the Organizer of a PUBLISHED event was deactivated and a fan authorizes a card for a lottery entry
- **THEN** AuthorizeCard fails with FailedPrecondition and no card authorization is opened
