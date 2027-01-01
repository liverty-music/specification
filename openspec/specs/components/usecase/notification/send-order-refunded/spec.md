# components/usecase/notification/send-order-refunded Specification

## Purpose
NotificationUseCase.SendOrderRefunded tells the fan of an Order refunded for 中止 (cancellation) how much was refunded and to which card: an email, and a push notification that opens the Order.

```mermaid
sequenceDiagram
autonumber
participant UC as NotificationUseCase.SendOrderRefunded
participant Order
participant User
participant Concert
participant ResaleListing
Order-->>UC: CommitRefund (refunded)
Note over UC: once per Order, a failure other than NotFound runs it again
UC->>Order: Get
break Order not found, or refund reason is Dispute
  Note over UC: send nothing
end
UC->>User: Get
UC->>Order: GetEventID
UC->>Concert: ListByIDs
UC->>ResaleListing: ListByOrder
break every Ticket resold
  Note over UC: send nothing
end
UC->>Order: SendRefundEmail
UC->>UC: Deliver "order_refunded, opens the Order"
```

## Requirements

### Requirement: The refund notice once per refunded order

SendOrderRefunded SHALL run for each Order announced as refunded by Order.CommitRefund, once per Order: a run again for the same Order, after a stop or a repeated announcement, sends no second email and no second push. It SHALL read the Order with Order.Get and SHALL send nothing when its refund reason is Dispute.

#### Scenario: Dispute
- **WHEN** an Order is announced refunded with the reason Dispute
- **THEN** nothing is sent

#### Scenario: Refund announced twice
- **WHEN** the same announcement is delivered twice
- **THEN** the fan receives one email and one push

### Requirement: SendOrderRefunded reads what a cancellation refund notice needs

For an Order refunded with the reason Cancellation, SendOrderRefunded SHALL read:
- the Order's user with User.Get and its event with Order.GetEventID;
- the event's concert with Concert.ListByIDs;
- the Order's resale listings with ResaleListing.ListByOrder.

When Order.Get fails with NotFound, SendOrderRefunded SHALL send nothing and finish. When reading fails with Unavailable, it is run again; any other read failure ends with that failure, which is reported for an admin.

#### Scenario: Read refused
- **WHEN** reading fails with Internal
- **THEN** SendOrderRefunded ends with that failure, sends nothing and is reported for an admin

#### Scenario: Event deleted before the notice
- **WHEN** Order.Get fails with NotFound because the Event was deleted with its Orders
- **THEN** nothing is sent and the notice is finished

### Requirement: Tickets resold before the refund are not counted as refunded

For an Order refunded with the reason Cancellation, the number of tickets refunded SHALL be the Order's ticket count less its Tickets whose listing was Sold through official resale (公式リセール) before the refund. The refund amount can be less than their price when the card issuer already returned part of the payment through a dispute. When every Ticket of the Order was resold, SendOrderRefunded SHALL send nothing.

#### Scenario: Every ticket resold
- **WHEN** an Order is announced refunded for Cancellation with the amount 0 because every ticket was resold
- **THEN** nothing is sent

### Requirement: The refund email states the concert, amount and ticket count

For an Order refunded with the reason Cancellation, SendOrderRefunded SHALL send, with Order.SendRefundEmail to the user's email address and in the user's preferred language (Japanese when none), a message stating:
- the concert's title, date and venue, and that it was 中止 (cancelled);
- the refund amount, 税込 (tax-inclusive), and the number of tickets refunded.

#### Scenario: Refund email
- **WHEN** a 6000 yen Order of 2 tickets paid with a VISA card ending in 1234 is announced refunded with the reason Cancellation and the amount 6000 yen
- **THEN** the fan receives one email with the concert, 2 tickets, 6000 yen 税込, the card VISA ending in 1234 and that the tickets are no longer valid

### Requirement: The refund email states the card and any resold tickets

The message of Order.SendRefundEmail SHALL also state:
- that the refund went to the card with the Order's card brand and last four digits, and that when it appears on the statement depends on the card issuer;
- when fewer tickets were refunded than the Order's ticket count, that the resold tickets were already refunded at their sale.

#### Scenario: One ticket resold
- **WHEN** an Order of 2 tickets, one resold, is announced refunded for Cancellation with the amount 3000 yen
- **THEN** the email states 1 ticket and 3000 yen, and that the resold ticket was already refunded

### Requirement: The refund email states what was already returned and ticket validity

The message of Order.SendRefundEmail SHALL also state:
- when the refund amount is less than the price of the tickets refunded, that the rest was already returned to the card through the card issuer;
- that the refunded tickets are no longer valid for entry.

#### Scenario: Part returned through a dispute
- **WHEN** a 10000 yen Order of 2 tickets, none resold, that had a settled partial dispute of 5000 yen is announced refunded for Cancellation with the amount 5000 yen
- **THEN** the email states 2 tickets and 5000 yen, and that the rest was already returned to the card through the card issuer

### Requirement: A refund push follows the email

After the email of Order.SendRefundEmail is sent, SendOrderRefunded SHALL start NotificationUseCase.Deliver for the Order's user with a notification of type order_refunded, named after the type and the Order, whose message the Notification entity renders in the user's language with the refund amount, and opening the Order when tapped. A user with no registered browser receives the email only.

#### Scenario: Fan allowed notifications
- **WHEN** the Order's user has a registered browser
- **THEN** an order_refunded notification is pushed and opens the Order

### Requirement: The refund email is sent once

SendOrderRefunded SHALL send through EmailUseCase.Send, so a repeated announcement or a run again after a stop sends no second email. When Send fails, it SHALL end with that failure, which is reported for an admin.

#### Scenario: Mail service refuses
- **WHEN** Order.SendRefundEmail fails with InvalidArgument
- **THEN** SendOrderRefunded ends with that failure and is reported for an admin

#### Scenario: Mail unavailable
- **WHEN** Order.SendRefundEmail fails with Unavailable and the mail service later answers
- **THEN** the email is sent once
