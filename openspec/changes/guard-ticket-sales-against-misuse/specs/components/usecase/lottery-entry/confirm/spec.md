## MODIFIED Requirements

### Requirement: When Confirm rejects a card authorization

Confirm SHALL reject the card authorization only when its TicketStock no longer exists, when it does not confirm the purchase, or when LotteryEntry.Create fails with AlreadyExists (another entry of the fan in the sale for the event) or FailedPrecondition (the event is not on sale, the application no longer fits the event, or the sale's end time passed). Confirm then fails with InvalidArgument when the amount differs, and with FailedPrecondition otherwise.

#### Scenario: American Express card
- **WHEN** the Authorized card authorization is on an American Express card
- **THEN** it is released, Confirm fails with FailedPrecondition and no entry is made

#### Scenario: Amount differs
- **WHEN** the Authorized card authorization is for 8000 yen and the stock's price times its count is 16000 yen
- **THEN** it is released, Confirm fails with InvalidArgument and no entry is made

#### Scenario: Second entry in the sale
- **WHEN** the fan already has an entry in the sale for the same event with another card authorization, for any stock of the event
- **THEN** this card authorization is released, Confirm fails with FailedPrecondition and the first entry is unchanged

#### Scenario: No longer fits
- **WHEN** the fan bought A席 tickets for the event in another tab after authorizing their card for S席
- **THEN** the card authorization is released, Confirm fails with FailedPrecondition and no entry is made

#### Scenario: After the end time
- **WHEN** Confirm runs for an Authorized card authorization that no Order holds, after the sale's end time
- **THEN** the card authorization is released, Confirm fails with FailedPrecondition and no entry is made

#### Scenario: Concert cancelled during card authentication
- **WHEN** the event was cancelled after the fan authorized their card, and Confirm runs for the Authorized card authorization that no Order holds
- **THEN** the card authorization is released, Confirm fails with FailedPrecondition and no entry is made

#### Scenario: TicketStock gone
- **WHEN** the card authorization's TicketStock was deleted with its event
- **THEN** the card authorization is released, Confirm fails with FailedPrecondition and no entry is made

#### Scenario: Organizer deactivated before the confirmation
- **WHEN** the Organizer is deactivated after the fan authorized their card and before Confirm
- **THEN** Confirm fails with FailedPrecondition, no entry is stored and the card authorization is rejected
