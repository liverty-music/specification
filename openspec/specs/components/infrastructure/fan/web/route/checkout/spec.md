# components/infrastructure/fan/web/route/checkout Specification

## Purpose
The fan's checkout screens for a first-come ticket sale: choosing how many tickets, confirming the 本人確認 (identity check) details, paying by card, and the 特商法 (Specified Commercial Transactions Act) final confirmation before the order is placed, ending on a completion screen.

## Requirements

### Requirement: Choose the count and hold the tickets

The checkout SHALL open from an event's ticket section for a signed-in fan, on one TicketStock of the event, with the event's open FirstCome sale. It SHALL show the seat type's name and offer a count from 1 to the event's per-account limit, showing the price per ticket and the total, both 税込 (tax-inclusive).

#### Scenario: Fan picks two tickets

- **WHEN** a fan picks 2 S席 tickets of 3000 yen
- **THEN** the screen shows S席, the total shows 6,000円（税込） and continuing holds them with a 15-minute countdown

### Requirement: Continuing holds the tickets and counts down the hold

Continuing SHALL hold the tickets with CheckoutUseCase.Start and show how long the hold lasts, counting down from its expiry. While a request is in flight, the continue action SHALL be disabled. Reopening the checkout during the hold SHALL resume it with the same countdown.

#### Scenario: Fan reloads mid-checkout

- **WHEN** the fan reloads the page 5 minutes into the hold
- **THEN** the checkout resumes with 10 minutes left

### Requirement: The checkout says why the tickets could not be held

When continuing fails with FailedPrecondition, the checkout SHALL re-read the event's sales with TicketSaleUseCase.ListByEvent and say the sale has ended, sold out or was cancelled when the sale's window is closed or the TicketStock is SoldOut, that the fan's tickets for the event are of another seat type when they are, and that the per-account limit was reached otherwise.

#### Scenario: Last tickets in other checkouts

- **WHEN** continuing fails because the remaining tickets are held by others
- **THEN** the screen says the tickets are sold out for now, that other fans are checking out, and that they may be available again in a few minutes

#### Scenario: Over the limit

- **WHEN** continuing fails because the fan would exceed the per-account limit
- **THEN** the screen says how many tickets one account may hold for the event, counting the tickets it already holds and has applied for

#### Scenario: Another seat type held

- **WHEN** continuing fails because the fan holds A席 tickets for the event and chose S席
- **THEN** the screen says the fan's tickets for this date are A席 and one account holds one seat type per date

#### Scenario: Sale ended before continuing

- **WHEN** continuing fails because the sale ended or sold out after the fan opened the checkout
- **THEN** the screen re-reads the sale and says it has ended or sold out, not that the limit was reached

### Requirement: Card payment

The checkout SHALL take the card through a card form that also offers Apple Pay or Google Pay where the device supports them. It SHALL authorize the card with CheckoutUseCase.AuthorizeCard, sending the full name and phone number, and complete the card issuer's authentication in the page. It SHALL say that the card is not charged until the order is placed.

#### Scenario: Card declined

- **WHEN** the card issuer declines the authentication
- **THEN** the screen says the card could not be used and lets the fan try another card without losing the hold

#### Scenario: Hold ended before authorizing

- **WHEN** authorizing fails because the hold has ended
- **THEN** the screen says the 15 minutes have passed and offers to start again

### Requirement: A refused name or phone number returns the fan to the personal details step

When authorizing the card with CheckoutUseCase.AuthorizeCard fails with InvalidArgument, the checkout SHALL return to the personal details step and say that the name or phone number could not be used, keeping the hold.

#### Scenario: Name or phone number refused

- **WHEN** authorizing fails with InvalidArgument
- **THEN** the screen returns to the personal details step with the entered name and phone number and says to check them, and the hold continues

### Requirement: Outcome of placing the order

Placing the order SHALL call OrderUseCase.Place. On success, the checkout SHALL show the completion screen with the event, the number of tickets, the total paid and a link to the Tickets screen. It SHALL then offer to allow notifications when the fan has not allowed them, and to add the app to the home screen when it is not installed.

#### Scenario: Purchase placed

- **WHEN** the purchase succeeds
- **THEN** the completion screen shows 2 tickets and 6,000円 with a link to the Tickets screen

### Requirement: A failed order on an Expired Checkout offers to start again

When placing the order fails, the checkout SHALL read the Checkout with CheckoutUseCase.Get and say, by its status:
- Expired: that the 15 minutes passed, that the card was not charged, that the released card authorization may still show on the card statement for a few days, and offer to start again.

#### Scenario: Hold ended at the last step

- **WHEN** placing the order fails because the hold has ended
- **THEN** the screen says the 15 minutes passed and the card was not charged, and offers to start again

### Requirement: A failed order on a Released Checkout says why it was released

When placing the order fails, the checkout SHALL read the Checkout with CheckoutUseCase.Get and say, by its status:
- Released with a commit time: that the card could not be charged, and offer to start again;
- Released without a commit time: that it was replaced by a newer checkout, for example in another tab, and offer to go to it.

#### Scenario: Card could not be charged

- **WHEN** placing the order fails and the Checkout is Released with a commit time
- **THEN** the screen says the card could not be charged and offers to start again

### Requirement: A failed order on a Held Checkout says the cause Place gave

When placing the order fails, the checkout SHALL read the Checkout with CheckoutUseCase.Get and say, by its status:
- Held: the cause Place gave: that the card authentication is not complete, to finish it and try again; that the concert is no longer on sale (中止 or unpublished); that the card authorization's amount does not match, and offer to start again; or that identity verification is needed for this sale, with a link to it.

#### Scenario: Concert cancelled before placing

- **WHEN** placing the order fails because the concert was cancelled while the Checkout is still Held
- **THEN** the screen says the concert is no longer on sale and does not ask the fan to finish card authentication

### Requirement: A failed order on a Committed or Completed Checkout says the tickets will appear

When placing the order fails, the checkout SHALL read the Checkout with CheckoutUseCase.Get and say, by its status:
- Committed or Completed: that the purchase is being completed and the tickets will appear in the Tickets screen shortly.

#### Scenario: Charge still completing

- **WHEN** placing the order fails with Unavailable after the commit
- **THEN** the screen says the purchase is being completed and the tickets will appear shortly

### Requirement: A sale that requires verification

When the sale requires verification, the checkout SHALL say so before the fan starts, and when the fan has no Active IdentityVerification it SHALL offer the way to verify instead of starting the checkout. A FailedPrecondition from CheckoutService.Start for a fan without an Active IdentityVerification SHALL be shown as the missing verification, not as a reached limit.

#### Scenario: Unverified fan on a verified sale
- **WHEN** a fan without an IdentityVerification opens the checkout of a sale that requires JPKI-only
- **THEN** the screen says the sale requires マイナンバーカード verification and offers to verify, and no checkout is started

#### Scenario: Verified fan on a verified sale
- **WHEN** a fan with an Active JPKI IdentityVerification opens the same checkout
- **THEN** the checkout starts as usual

### Requirement: Personal details, prefilled

The checkout SHALL ask for the 本人確認 full name and phone number, prefilled with the full name and phone number on the fan's User. The phone number field SHALL accept a Japanese domestic number or an E.164 number, with or without separators, and send it in E.164 form, as the lottery entry screen does. It SHALL state that the name and phone number are saved on the fan's account and shown on the face of their tickets.

#### Scenario: Returning fan

- **WHEN** a fan whose User has a full name and phone number reaches the personal details step
- **THEN** their name and phone number are already filled in and can be edited

### Requirement: The kept referral code goes with the checkout

When continuing holds the tickets with CheckoutService.Start, the checkout SHALL send the referral code kept on the device by the Concert page when the code has not expired and was kept for the Series of the checkout's event, and SHALL send no code otherwise. Sending a code SHALL NOT change anything the fan sees. Placing the order, failing or leaving the checkout SHALL leave the kept code on the device.

#### Scenario: Purchase three days after the link
- **WHEN** a fan who opened a link with `ref=member-a` for an event of XX Tour 2026 three days ago continues the checkout of any event of XX Tour 2026
- **THEN** Start is called with the code `member-a`

#### Scenario: Code expired
- **WHEN** the fan opened that link 8 days ago
- **THEN** Start is called without a code

#### Scenario: Another Series
- **WHEN** the kept code was kept for XX Tour 2026 and the fan checks out an event of another Series
- **THEN** Start is called without a code

#### Scenario: Direct visit
- **WHEN** no code is kept on the device
- **THEN** Start is called without a code

### Requirement: Checkout steps and the purchase start are reported

Each time the checkout shows one of its steps (count, personal details, payment, final confirmation, done, outcome, or the verification notice), it SHALL send one usage analytics event naming the step, with the Event and the TicketStock. When continuing from the count step holds the tickets, it SHALL send one purchase-initiated event with the Event, the TicketStock, the ticket count and the price band of its seat type.

#### Scenario: Fan reaches the final confirmation
- **WHEN** a fan holds 2 tickets, enters personal details and authorizes the card
- **THEN** one purchase-initiated event and one step event each for personal details, payment and final confirmation are sent

#### Scenario: Verification notice instead of a hold
- **WHEN** the checkout shows the verification notice, on opening or because holding the tickets was refused for the fan's verification
- **THEN** one step event naming the verification notice is sent and no purchase-initiated event is sent

### Requirement: 特商法 final confirmation of a first-come purchase

Before placing the order, the checkout SHALL show on one screen:
- the event, its date, venue, and open and start times;
- the seat type's name, the number of tickets, with the price per ticket and the total to pay, 税込;
- the payment method, credit card, with the card brand and last four digits, and that the card is charged when the order is placed;
- that the tickets are available in the app's Tickets screen immediately after purchase;
- the sale period.

#### Scenario: Final confirmation shown

- **WHEN** a fan reaches the last step for 2 S席 tickets of 3000 yen
- **THEN** every listed item is shown, including S席, and the action reads 6,000円を支払って購入する

### Requirement: The first-come final confirmation states the resale and cancellation terms

Before placing the order, the checkout SHALL also show, on the same one screen as the rest of the final confirmation:
- that resale of the tickets without the Organizer's consent is prohibited, and that the tickets are issued to the fan's own account and name;
- that the purchase cannot be cancelled or refunded except when the event is 中止 (cancelled), that no cooling-off applies, and that official resale opens only if the seat type sells out for the event.

#### Scenario: Terms on the first-come final confirmation

- **WHEN** a fan reaches the last step for 2 S席 tickets
- **THEN** the screen says resale without the Organizer's consent is prohibited, the tickets are issued to the fan's own account and name, the purchase cannot be cancelled or refunded except when the event is 中止, no cooling-off applies, and official resale opens only if S席 sells out for the event

### Requirement: The first-come final confirmation shows the Organizer's business details

Before placing the order, the checkout SHALL also show, on the same one screen as the rest of the final confirmation:
- the Organizer's business details, carried by the Series of the event's Concert: legal name, representative name, business address, business phone number and contact email.

#### Scenario: Organizer's business details on the first-come final confirmation

- **WHEN** a fan reaches the last step of a purchase
- **THEN** the screen shows the Organizer's legal name, representative name, business address, business phone number and contact email, as carried by the Series of the event's Concert

### Requirement: The first-come final confirmation lets the fan go back and correct

The checkout SHALL offer to go back and change the number of tickets or the personal details from the final confirmation screen, shown before placing the order.

#### Scenario: Fan corrects the name

- **WHEN** the fan goes back from the final confirmation to change their name and returns
- **THEN** the final confirmation shows the corrected name and the same hold

### Requirement: The place-order action states that it pays, with the amount

The place-order action of the final confirmation SHALL state that it pays, with the amount, and SHALL be disabled while the order is being placed.

#### Scenario: Double tap on the action

- **WHEN** the fan taps the action twice
- **THEN** the order is placed once

### Requirement: The screen's address

The checkout of one seat type of a first-come sale SHALL be served at `/concerts/<id>/checkout?stock=<stockId>`, where `<id>` is the Event and `<stockId>` the TicketStock; the concert page's buy action for that seat type opens it.

#### Scenario: Opening checkout from the concert page
- **WHEN** a fan taps the buy action of the 3000 yen seat type on `/concerts/<id>`
- **THEN** the app shows the checkout at `/concerts/<id>/checkout?stock=<id of that seat type>`

### Requirement: Only a count within the per-account limit is held

Continuing SHALL call CheckoutUseCase.Start only with a count from 1 to the event's per-account limit. For any other count it SHALL say how many tickets one account may hold for the event and hold nothing.

#### Scenario: Count above the limit is not sent

- **WHEN** the count to hold is 5 and the event's per-account limit is 4
- **THEN** the screen says one account may hold 4 tickets for the event and CheckoutUseCase.Start is not called

### Requirement: The card step needs a verified email

When a fan whose email is not verified reaches the card step, the screen SHALL ask for no card, SHALL say that the email address has to be verified first, and SHALL offer to open Settings. When AuthorizeCard fails with FailedPrecondition, the screen SHALL read the User again and say the same when the email is not verified, before it looks for another reason.

#### Scenario: Not verified

- **WHEN** a fan whose email is not verified continues from the personal details
- **THEN** no card is asked for, and the screen says that the address has to be verified and offers Settings

#### Scenario: Refused by the server

- **WHEN** AuthorizeCard fails with FailedPrecondition and the User read again has an email that is not verified
- **THEN** the screen says that the address has to be verified, and gives no other reason
