# components/usecase/notification/send-order-confirmation Specification

## Purpose
NotificationUseCase.SendOrderConfirmation tells a user their purchase went through, whether from a checkout, a won lottery entry or a won resale entry: an email with the purchase details and the Organizer's 特商法 disclosure, and, for a won entry, a push notification that opens their tickets.

```mermaid
sequenceDiagram
autonumber
participant UC as NotificationUseCase.SendOrderConfirmation
participant Order
participant User
participant Concert
participant Event
participant Organizer
Note over UC: runs for each Order announced as paid; an Unavailable read runs it again, any other failure ends it and is reported for an admin; the email goes through EmailUseCase.Send
UC->>Order: Get
UC->>User: Get
UC->>Concert: ListByIDs
UC->>Event: GetOrganizerID
UC->>Organizer: Get
UC->>Order: SendConfirmationEmail "once per Order"
opt source is a LotteryEntry or a ResaleEntry
  UC->>UC: Deliver "lottery_win or resale_win, opens the Tickets screen, once"
end
```

## Requirements

### Requirement: Confirmation email after every paid Order

SendOrderConfirmation SHALL run for each Order announced as paid, with its user and event. It SHALL send the email of Order.SendConfirmationEmail through EmailUseCase.Send, so a repeated announcement or a run again after a stop sends no second email. When Send fails, it SHALL end with that failure, which is reported for an admin.

#### Scenario: Mail service refuses
- **WHEN** Order.SendConfirmationEmail fails with InvalidArgument
- **THEN** SendOrderConfirmation ends with that failure and is reported for an admin

#### Scenario: Order announced twice
- **WHEN** the same announcement is delivered twice
- **THEN** the fan receives one email

#### Scenario: Mail unavailable
- **WHEN** Order.SendConfirmationEmail fails with Unavailable and the mail service later answers
- **THEN** the email is sent once

### Requirement: SendOrderConfirmation reads the Order, user, concert and Organizer

SendOrderConfirmation SHALL read:
- the Order with Order.Get;
- the Order's user with User.Get;
- the event's concert with Concert.ListByIDs;
- the event's Organizer with Event.GetOrganizerID and Organizer.Get.

When reading fails with Unavailable, it is run again; any other read failure ends with that failure, which is reported for an admin.

#### Scenario: Read refused
- **WHEN** reading fails with Internal
- **THEN** SendOrderConfirmation ends with that failure, sends nothing and is reported for an admin

### Requirement: The confirmation email states the concert and the payment

For a paid Order, SendOrderConfirmation SHALL send, with Order.SendConfirmationEmail to the user's email address and in the user's preferred language (Japanese when none), a message stating:
- for an Order whose source is a LotteryEntry, that the entry won the lottery;
- the concert's title, date, venue, and open and start times;
- the number of tickets and the total paid, 税込 (tax-inclusive);
- the pay time, the payment method (card) and the card brand and last four digits.

#### Scenario: Lottery win
- **WHEN** the Order of a won lottery entry is announced as paid
- **THEN** the winner receives the same confirmation email for their tickets, first saying that the entry won

### Requirement: The confirmation email states the Organizer and the ticket terms

The message of Order.SendConfirmationEmail SHALL also state:
- the Organizer's business details: legal name, representative name, business address, business phone number and contact email;
- that resale of the tickets without the Organizer's consent is prohibited;
- that tickets cannot be cancelled or refunded except when the concert is 中止 (cancelled);
- how to show the tickets.

#### Scenario: Checkout paid
- **WHEN** a fan's Order for 2 tickets of 6000 yen is announced as paid
- **THEN** the fan receives one email with the concert, 2 tickets, 6000 yen 税込, the card's last four digits, the Organizer's business details, the resale prohibition and the cancellation policy

### Requirement: Push notification after the email

After the email of Order.SendConfirmationEmail is sent, for an Order whose source is a LotteryEntry or a ResaleEntry, SendOrderConfirmation SHALL start NotificationUseCase.Deliver for the Order's user with a notification of type lottery_win or resale_win respectively, whose subject is the Order, named after the type and the Order; tapped, it opens the Tickets screen: these Orders are paid at a draw, when the fan is not looking at the app.

#### Scenario: Lottery winner allowed notifications

- **WHEN** the Order of a won lottery entry is announced as paid and its user has a registered browser
- **THEN** a lottery_win notification is pushed and opens the Tickets screen

#### Scenario: Official resale winner allowed notifications

- **WHEN** the Order of a won resale entry is announced as paid and its user has a registered browser
- **THEN** a resale_win notification is pushed and opens the Tickets screen

### Requirement: A Checkout's Order is not pushed, and others are pushed once

An Order whose source is a Checkout SHALL NOT be pushed: the fan has just completed the purchase on screen, and the email confirms it. A user with no registered browser receives the email only. A run again for the same Order, after a stop or a repeated announcement, starts no second Deliver, so the fan is pushed once; the email is still sent once.

#### Scenario: Fan allowed notifications

- **WHEN** an Order paid at checkout is announced as paid and its user has a registered browser
- **THEN** the fan receives the email and no push

#### Scenario: Paid announcement delivered twice

- **WHEN** the paid announcement of a won lottery entry's Order is delivered twice and SendOrderConfirmation runs twice
- **THEN** the fan receives one email and one lottery_win push
