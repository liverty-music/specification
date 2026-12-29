# components/usecase/resale-entry/authorize-card Specification

## Purpose
ResaleEntryUseCase.AuthorizeCard opens the card authorization a fan's official resale (公式リセール) application is paid with, for a ticket count of one sold-out TicketStock.

## Requirements

### Requirement: Card authorized for an application while resale is open

AuthorizeCard SHALL take the signed-in fan, a TicketStock, a ticket count, the fan's full name and phone number for 本人確認 (identity check), and an optional referral code. While the TicketStock's resale is open and none of its checks fails, it SHALL open a CardAuthorization with CardAuthorization.Create for the amount of the TicketStock's seat type for the count, carrying the TicketStock, the count and the referral code, and return it.

#### Scenario: Card authorized
- **WHEN** a fan holding no ticket for the event asks to apply for 2 tickets of a sold-out stock priced 5000 yen
- **THEN** a card authorization for 10000 yen carrying the stock and the count is returned

### Requirement: AuthorizeCard needs a TicketStock whose resale is open

AuthorizeCard SHALL read the given TicketStock with TicketStock.Get, failing with NotFound when it does not exist, and fail with FailedPrecondition when its resale is not open at the current time or Event.IsEventPublished reports false for its event, as for a 中止 (cancelled) concert.

#### Scenario: Not sold out
- **WHEN** the stock is not sold out
- **THEN** AuthorizeCard fails with FailedPrecondition and no card authorization is opened

### Requirement: AuthorizeCard checks the ticket count and the identity details

AuthorizeCard SHALL fail with InvalidArgument when the ticket count is below 1, or the full name or phone number is missing or breaks the User's personal details rule, and with FailedPrecondition when the count is above the per-account limit of the TicketStock's event.

#### Scenario: Count over the limit
- **WHEN** the fan asks for 5 tickets and the event's per-account limit is 4
- **THEN** AuthorizeCard fails with FailedPrecondition and no card authorization is opened

#### Scenario: Missing identity details
- **WHEN** the full name or the phone number is empty
- **THEN** AuthorizeCard fails with InvalidArgument and no card authorization is opened

### Requirement: AuthorizeCard refuses an application that does not fit the event

AuthorizeCard SHALL read the tickets the fan holds for the TicketStock's event with Order.GetHeldForEvent and fail with FailedPrecondition when the application does not fit the event (the per-account limit or the seat type rule), so the fan is not asked to authenticate a card for an entry that would be refused.

#### Scenario: Another seat type held
- **WHEN** the fan holds S席 tickets for the event and asks for A席
- **THEN** AuthorizeCard fails with FailedPrecondition and no card authorization is opened

### Requirement: AuthorizeCard needs a verified fan when a sale requires verification

AuthorizeCard SHALL fail with FailedPrecondition when the fan does not hold an Active IdentityVerification and any sale of the TicketStock's event requires verification.

#### Scenario: Verification required
- **WHEN** a sale of the event requires verification and the fan holds none
- **THEN** AuthorizeCard fails with FailedPrecondition
