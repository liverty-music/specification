# components/usecase/notification/send-lottery-loss Specification

## Purpose
NotificationUseCase.SendLotteryLoss tells a fan that their lottery entry lost and that nothing is charged: an email, and a push notification that opens the event.

```mermaid
sequenceDiagram
autonumber
participant UC as NotificationUseCase.SendLotteryLoss
participant LotteryEntry
participant Order
participant User
participant TicketStock
participant Concert
LotteryEntry-->>UC: PersistDrawOutcome (Lost)
LotteryEntry-->>UC: RevertWin (Lost)
LotteryEntry-->>UC: EndEnteredByEvent (Lost)
Note over UC: an Unavailable read runs it again, any other failure ends it and is reported for an admin; the email goes through EmailUseCase.Send
UC->>LotteryEntry: Get
UC->>Order: Get
UC->>User: Get
UC->>TicketStock: Get
UC->>Concert: ListByIDs
UC->>LotteryEntry: SendLossEmail "once per entry"
UC->>UC: Deliver "lottery_loss, once per entry"
```

## Requirements

### Requirement: Loss email after every Lost result

SendLotteryLoss SHALL run for each LotteryEntry announced Lost, by LotteryEntry.PersistDrawOutcome, LotteryEntry.RevertWin or LotteryEntry.EndEnteredByEvent, with its entry. It SHALL send the email of LotteryEntry.SendLossEmail through EmailUseCase.Send, so a repeated announcement or a run again after a stop sends no second email. When Send fails, it SHALL end with that failure, which is reported for an admin.

#### Scenario: Mail service refuses
- **WHEN** LotteryEntry.SendLossEmail fails with InvalidArgument
- **THEN** SendLotteryLoss ends with that failure and is reported for an admin

#### Scenario: Loss announced twice
- **WHEN** the same announcement is delivered twice
- **THEN** the fan receives one email

#### Scenario: Mail unavailable
- **WHEN** LotteryEntry.SendLossEmail fails with Unavailable and the mail service later answers
- **THEN** the email is sent once

### Requirement: SendLotteryLoss reads the entry, its Order, user, stock and concert

SendLotteryLoss SHALL read:
- the entry with LotteryEntry.Get and its Order with Order.Get;
- the Order's user with User.Get;
- the Order's TicketStock, its SeatType and its event with TicketStock.Get;
- the event's concert with Concert.ListByIDs.

When reading fails with Unavailable, it is run again; any other read failure ends with that failure, which is reported for an admin.

#### Scenario: Read refused
- **WHEN** reading fails with Internal
- **THEN** SendLotteryLoss ends with that failure, sends nothing and is reported for an admin

### Requirement: The loss email states the entry and that nothing was charged

For a Lost LotteryEntry, SendLotteryLoss SHALL send, with LotteryEntry.SendLossEmail to the user's email address and in the user's preferred language (Japanese when none), a message stating:
- the concert's title, date and venue, and the SeatType and ticket count entered;
- that the card was not charged, and that the amount held on the card is given back, which may still show on the card statement for a few days.

#### Scenario: Entry not drawn
- **WHEN** a fan's entry for 2 tickets is announced Lost with the lost reason "not drawn"
- **THEN** the fan receives one email with the concert, the SeatType, 2 tickets, that the entry was not drawn and that nothing is charged

### Requirement: The loss email states why the entry was lost

The message of LotteryEntry.SendLossEmail SHALL also state, by the entry's lost reason: that the entry was not drawn, that the entry won but its card could not be charged, so the win was cancelled, or that the concert is 中止 (cancelled), so the entry ended.

#### Scenario: Card could not be charged
- **WHEN** a fan's entry is announced Lost with the lost reason "card could not be charged"
- **THEN** the fan receives one email saying the entry won but the card could not be charged, so the win was cancelled

#### Scenario: Concert cancelled email
- **WHEN** a fan's entry is announced Lost with the lost reason "concert cancelled", whether it was Entered or Won
- **THEN** the fan receives one email saying the concert is cancelled, so the entry ended, and that nothing is charged; it does not say the entry was not drawn

### Requirement: Push notification after the email

After the email of LotteryEntry.SendLossEmail is sent, SendLotteryLoss SHALL start NotificationUseCase.Deliver for the user of the entry's Order with a notification of type lottery_loss, named after the type and the entry. A user with no registered browser receives the email only. A run again for the same entry, after a stop or a repeated announcement, starts no second Deliver, so the fan is pushed once; the email is still sent once.

#### Scenario: Fan allowed notifications
- **WHEN** the user of the entry's Order has a registered browser
- **THEN** a lottery_loss notification is pushed and opens the event's page

### Requirement: The lottery_loss notification says why the entry was lost

The lottery_loss notification that SendLotteryLoss starts SHALL carry the message the Notification entity renders from the entry's lost reason in the user's language, and SHALL open the event's page when tapped.

#### Scenario: Concert cancelled push
- **WHEN** the user of an entry announced Lost with the lost reason "concert cancelled" has a registered browser
- **THEN** a lottery_loss notification saying the concert is cancelled and that nothing is charged is pushed
