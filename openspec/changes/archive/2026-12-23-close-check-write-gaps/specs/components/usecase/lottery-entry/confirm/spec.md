## MODIFIED Requirements

### Requirement: An entry and its Order are made from an authorized card authorization

Confirm SHALL take a card authorization and, when the fan calls it, the calling fan. It SHALL first:
- read the card authorization with CardAuthorization.Get and fail with PermissionDenied, without revealing whether it exists, when it does not exist, is not for a lottery entry, or is not the calling fan's; other failures are returned unchanged;
- return the entry whose Order holds the card authorization, when one exists (LotteryEntry.GetByCardAuthorizationID), so a repeated Confirm changes nothing;
- fail with FailedPrecondition when the card authorization is Pending, Captured or Released, releasing nothing and deciding nothing, so a Confirm after the fan completes card authentication is still decided.

It SHALL then decide the card authorization once. However many Confirms reach this point for one card authorization, they SHALL share one decision and each get its outcome. A Confirm that begins after the decision ended is answered by the checks above: with the entry when one was made, and with FailedPrecondition when the card authorization was released. The decision SHALL:
1. read the card authorization again with CardAuthorization.Get and its TicketStock with TicketStock.Get, and check that the card authorization confirms the purchase for the stock's SeatType amount for its ticket count;
2. make the Entered entry and its Pending Order with LotteryEntry.Create from the card authorization's sale, TicketStock, user, ticket count and referral code, which returns the existing entry when an Order already holds the card authorization;
3. when it made no entry, release the card authorization with CardAuthorization.Release, and only then end as rejected.

It SHALL reject the card authorization only when its TicketStock no longer exists, when it does not confirm the purchase, or when LotteryEntry.Create fails with AlreadyExists (another entry of the fan in the sale for the event) or FailedPrecondition (the event is not PUBLISHED, as for a 中止 (cancelled) concert, the application no longer fits the event, or the sale's end time passed). Confirm then fails with InvalidArgument when the amount differs, and with FailedPrecondition otherwise. A card authorization that an Order holds SHALL never be released by Confirm. No money is captured at entry.

A decision that started SHALL run to its end when the caller is gone, and a step that fails temporarily SHALL be tried again. When the decision has not ended 8 seconds after a fan's Confirm began to wait for it, that Confirm SHALL fail with Unavailable while the decision goes on; a Confirm called again joins it or, after its end, gets the answer of the checks above.

#### Scenario: Fan confirms
- **WHEN** a fan confirms their Authorized 16000 yen card authorization for 2 S席 tickets at 8000 yen
- **THEN** a Pending Order for 2 tickets with that card authorization and its Entered entry are made, the entry is returned, and nothing is charged

#### Scenario: Confirmed twice
- **WHEN** Confirm runs again for a card authorization that an Order already holds
- **THEN** that Order's entry is returned unchanged

#### Scenario: Fan and notice at the same time
- **WHEN** the fan's Confirm and the payment provider's notice run at the same time for one card authorization of 2 tickets, for an event whose per-account limit is 2
- **THEN** one Order and entry are made, the fan gets the entry, and the card authorization is not released

#### Scenario: Card authentication not completed
- **WHEN** the card authorization is still Pending
- **THEN** Confirm fails with FailedPrecondition, no entry is made and nothing is released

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

#### Scenario: Release fails
- **WHEN** Confirm rejects an Authorized card authorization and CardAuthorization.Release fails with Unavailable for a minute
- **THEN** the fan's Confirm fails with Unavailable, no entry is made, and the card authorization is released once the payment provider answers again

#### Scenario: Someone else's card authorization
- **WHEN** a fan confirms a card authorization opened for another fan, whose Order holds it
- **THEN** Confirm fails with PermissionDenied and returns no entry

#### Scenario: Server stops between the refusal and the release
- **WHEN** the decision refused the entry and the process stops before the card authorization is released
- **THEN** the card authorization is released once the process runs again, without another Confirm
