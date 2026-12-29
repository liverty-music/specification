# components/usecase/checkout/start Specification

## Purpose
CheckoutUseCase.Start begins a fan's checkout for a TicketStock of an event a FirstCome TicketSale names, or resumes it: it holds the chosen number of tickets for 15 minutes and returns the holding Checkout, and records the referral code it was started with.

```mermaid
sequenceDiagram
autonumber
participant UC as CheckoutUseCase.Start
participant TicketStock
participant Event
participant TicketSale
participant LotteryEntry
participant IdentityVerification
participant Order
participant Checkout
UC->>TicketStock: Get
break TicketStock does not exist
  Note over UC: fail with NotFound
end
UC->>Event: IsEventPublished
break event is not published
  Note over UC: fail with FailedPrecondition
end
UC->>TicketSale: ListByEvent
break no FirstCome sale of the event is open
  Note over UC: fail with FailedPrecondition
end
UC->>LotteryEntry: ListEnteredByTicketSaleAndTicketStock
break a closed Lottery sale still has Entered entries for the stock
  Note over UC: fail with FailedPrecondition
end
break count below 1
  Note over UC: fail with InvalidArgument
end
break count above the per-account limit
  Note over UC: fail with FailedPrecondition
end
opt sale requires verification
  UC->>IdentityVerification: GetByUserID
  break no Active IdentityVerification
    Note over UC: fail with FailedPrecondition
  end
end
UC->>Order: GetHeldForEvent "not counting the fan's own holding Checkout"
break application does not fit the event
  Note over UC: fail with FailedPrecondition
end
UC->>Checkout: GetOrCreateHeld "hold for 15 minutes, with the ReferralCode"
```

## Requirements

### Requirement: Verification gate

When the sale requires verification, Start SHALL require the fan to hold an IdentityVerification whose status is Active, read with IdentityVerification.GetByUserID, and SHALL fail with FailedPrecondition otherwise, holding nothing. When the sale's requirement is None, no IdentityVerification is needed.

#### Scenario: First-come sale requires verification
- **WHEN** a FirstCome sale requires JPKI-only and the fan has never verified
- **THEN** Start fails with FailedPrecondition and nothing is held

#### Scenario: Verified fan starts a checkout
- **WHEN** a FirstCome sale requires verification and the fan's IdentityVerification is Active
- **THEN** Start continues with the other checks

### Requirement: Start a checkout for a ticket stock

When none of its checks fails, Start SHALL call Checkout.GetOrCreateHeld with the open FirstCome sale of the TicketStock's event, the TicketStock, the ticket count and the ReferralCode, and return the Checkout it gives; its failures are returned unchanged.

Starting again with the same count while the hold lasts SHALL resume the same Checkout.

#### Scenario: Fan starts a checkout
- **WHEN** a signed-in fan starts a checkout for 2 S席 tickets of an Available stock while a FirstCome sale of the event is open
- **THEN** a Pending Order and a Checkout holding 2 tickets for 15 minutes are created and the Checkout is returned

#### Scenario: Fan reloads mid-checkout
- **WHEN** the fan reloads the page and starts again with the same count within the hold
- **THEN** the same Checkout is returned with its original hold expiry

#### Scenario: Last tickets in other checkouts
- **WHEN** the stock is AllHeld while a FirstCome sale is open
- **THEN** Start fails with ResourceExhausted and nothing is held

#### Scenario: Checkout from a referral link
- **WHEN** a fan starts a checkout for 2 tickets with the code `member-a`
- **THEN** the Checkout's Order has the referral code `member-a`

#### Scenario: Another link before confirming
- **WHEN** the fan's holding Checkout's Order has the code `member-a` and the fan starts again with the same count and the code `member-b`
- **THEN** the same Checkout is returned and its Order keeps `member-a`

#### Scenario: No code
- **WHEN** a fan starts a checkout without a code
- **THEN** the Checkout's Order has no referral code

### Requirement: Start needs an existing TicketStock of a published event

Start SHALL take the calling fan, a TicketStock, a ticket count, an optional ReferralCode and the current time:
- It SHALL read the TicketStock with TicketStock.Get, failing with NotFound when it does not exist.
- It SHALL fail with FailedPrecondition when Event.IsEventPublished reports false for the stock's event, as for a 中止 (cancelled) concert.

#### Scenario: Concert cancelled
- **WHEN** the event's concert was cancelled after the sale opened
- **THEN** Start fails with FailedPrecondition and nothing is held

### Requirement: Start needs a FirstCome sale that is open

Start SHALL read the sales of the TicketStock's event with TicketSale.ListByEvent. The Checkout belongs to the FirstCome sale of the event whose window is open at the current time; when there is none, Start SHALL fail with FailedPrecondition.

#### Scenario: Sale not open yet
- **WHEN** no FirstCome sale of the event has opened
- **THEN** Start fails with FailedPrecondition and nothing is held

#### Scenario: Only a lottery is open
- **WHEN** the only open sale of the event is a Lottery sale
- **THEN** Start fails with FailedPrecondition and nothing is held

#### Scenario: Every sale ended
- **WHEN** every sale of the event has ended
- **THEN** Start fails with FailedPrecondition and nothing is held

#### Scenario: Sale not open with a code
- **WHEN** a fan starts a checkout with the code `member-a` while no FirstCome sale is open
- **THEN** Start fails with FailedPrecondition and nothing is stored

### Requirement: Start waits for a closed Lottery sale to be drawn

Start SHALL fail with FailedPrecondition while a Lottery sale of the TicketStock's event has closed and still has Entered entries for the TicketStock, read with LotteryEntry.ListEnteredByTicketSaleAndTicketStock, because that draw has not yet taken its winners' tickets from the TicketStock.

#### Scenario: Presale lottery not drawn yet
- **WHEN** a general first-come sale opens at the instant its event's presale lottery closes and a fan starts a checkout before that lottery's entries for the stock are drawn
- **THEN** Start fails with FailedPrecondition and holds nothing

### Requirement: Start checks the ticket count and the verification gate

Start SHALL fail with InvalidArgument when the ticket count is below 1, and with FailedPrecondition when it is above the per-account limit of the TicketStock's event. It SHALL apply the verification gate.

#### Scenario: Count over the limit
- **WHEN** the fan asks for 5 tickets and the event's per-account limit is 4
- **THEN** Start fails with FailedPrecondition and nothing is held

#### Scenario: No tickets
- **WHEN** the fan asks for 0 tickets
- **THEN** Start fails with InvalidArgument and nothing is held

### Requirement: Start refuses an application that does not fit the event

Start SHALL read what the fan holds for the TicketStock's event with Order.GetHeldForEvent, not counting the Order of the fan's own holding Checkout, which is resumed or replaced, and fail with FailedPrecondition when the application does not fit the event.

#### Scenario: Presale winner over the limit
- **WHEN** the event's per-account limit is 4, the fan won 4 S席 tickets in the presale and starts a checkout for 1 S席
- **THEN** Start fails with FailedPrecondition and nothing is held

#### Scenario: Another seat type
- **WHEN** the fan holds 2 S席 tickets for the event and starts a checkout for 1 A席
- **THEN** Start fails with FailedPrecondition and nothing is held

#### Scenario: Changing the count of a holding checkout
- **WHEN** the event's limit is 4, the fan's holding Checkout holds 4 tickets and the fan starts again for 3
- **THEN** the application fits, the holding Checkout is replaced and its Order becomes Void
