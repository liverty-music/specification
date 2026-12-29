# components/usecase/notification/send-event-cancelled Specification

## Purpose
NotificationUseCase.SendEventCancelled tells each fan who bought tickets for an Event that it is 中止 (cancelled) and that the price of the tickets they still hold is refunded: an email, and a push notification that opens the event's page.

```mermaid
sequenceDiagram
autonumber
participant UC as NotificationUseCase.SendEventCancelled
participant Series
participant Order
participant User
participant Concert
participant Ticket
Series-->>UC: CancelEvents (each cancelled Event)
UC->>Order: ListByEvent
break listing fails
  Note over UC: fail and run again
end
loop each Paid Order not yet told, a failure does not stop the others
  UC->>Order: Get
  break no longer Paid or no longer exists
    Note over UC: send nothing for it
  end
  UC->>User: Get
  UC->>Order: GetEventID
  UC->>Concert: ListByIDs
  UC->>Ticket: ListByUserAndEvent
  break no Issued Ticket, every Ticket resold
    Note over UC: send nothing for it
  end
  UC->>Order: SendCancellationEmail
  UC->>UC: Deliver "concert_cancelled"
end
```

## Requirements

### Requirement: Every fan with a Paid Order of a cancelled event is told once per order

SendEventCancelled SHALL run for each Event announced as cancelled by Series.CancelEvents. It SHALL list the Event's Orders with Order.ListByEvent and run the cancellation notice of the requirements below for each Paid Order, once per Order: a run again for the same Event, after a stop or a repeated announcement, sends no second email and no second push for an Order already told.

#### Scenario: Two fans
- **WHEN** an Event with two Paid Orders of two fans is announced as cancelled
- **THEN** each of the two fans receives one email and one concert_cancelled push

#### Scenario: Cancellation announced twice
- **WHEN** the same announcement is delivered twice
- **THEN** each fan receives one email and one push per Order

#### Scenario: No paid order
- **WHEN** an Event with no Paid Order is announced as cancelled
- **THEN** nothing is sent

### Requirement: A Refunded Order is not told of the cancellation

A Refunded Order SHALL NOT be told of the cancellation: its Tickets are already Voided and its money already returned, by a 中止 refund whose own notice says the concert was cancelled or by a dispute through the card issuer.

#### Scenario: Already refunded
- **WHEN** an Event is announced as cancelled and one of its Orders is already Refunded
- **THEN** that Order's fan receives no cancellation notice

#### Scenario: Refunded by a dispute before the cancellation
- **WHEN** an Event is announced as cancelled and one of its Orders was Refunded for a dispute earlier
- **THEN** that Order's fan receives no cancellation notice

### Requirement: A failed notice does not stop the event's other notices

When SendEventCancelled's listing of the Event's Orders fails with Unavailable, SendEventCancelled is run again, and any other listing failure ends it with that failure, which is reported for an admin; a failure for one Order SHALL NOT stop the notices of the Event's other Orders.

#### Scenario: Listing refused
- **WHEN** Order.ListByEvent fails with Internal
- **THEN** SendEventCancelled ends with that failure, tells no one and is reported for an admin

### Requirement: SendEventCancelled reads the Order, its user, event and Tickets

For one Paid Order, SendEventCancelled SHALL read:
- the Order with Order.Get, its user with User.Get and its event with Order.GetEventID;
- the event's concert with Concert.ListByIDs;
- the user's Tickets of that event with Ticket.ListByUserAndEvent, counting the Order's Issued Tickets.

When reading fails with Unavailable, that Order's notice is run again; any other read failure, except that the Order no longer exists, ends that notice with that failure, which is reported for an admin.

#### Scenario: Read refused
- **WHEN** reading fails with Internal
- **THEN** that Order's notice ends with that failure, sends nothing and is reported for an admin

### Requirement: The cancellation notice

For one Paid Order, SendEventCancelled SHALL send, with Order.SendCancellationEmail to the user's email address and in the user's preferred language (Japanese when none), a message stating:
- the concert's title, date and venue, and that it is 中止 (cancelled);
- when the Order has a Ticket resold through official resale (公式リセール), that the resold Ticket was already refunded at its sale.

#### Scenario: One ticket resold
- **WHEN** the notice runs for a 6000 yen Order of 2 Tickets, one of them resold
- **THEN** the email states 1 ticket and 3000 yen, and that the resold ticket was already refunded

### Requirement: The cancellation email states the price refunded

The message that SendEventCancelled sends for one Paid Order with Order.SendCancellationEmail SHALL also state:
- the number of the Order's Issued Tickets and their price, 税込 (tax-inclusive): the Order's amount divided by its ticket count, times that number;
- that this price is refunded to the card with the Order's card brand and last four digits, and that a second notice follows once the refund is made.

#### Scenario: Cancellation email
- **WHEN** the notice runs for a Paid 6000 yen Order of 2 Issued Tickets paid with a VISA card ending in 1234
- **THEN** the fan receives one email with the concert, that it is cancelled, 2 tickets, 6000 yen 税込 and the card VISA ending in 1234

### Requirement: A cancellation push follows the email

After the cancellation email of a Paid Order is sent, SendEventCancelled SHALL start NotificationUseCase.Deliver for the Order's user with a notification of type concert_cancelled whose subject is the Order, named after the type and the Order; tapped, it opens the event's page. A user with no registered browser receives the email only.

#### Scenario: Fan allowed notifications
- **WHEN** the Order's user has a registered browser
- **THEN** a concert_cancelled notification is pushed and opens the event's page

### Requirement: Nothing is sent when nothing of the Order will be refunded

When the Order is no longer Paid or no longer exists when it is read, SendEventCancelled SHALL send nothing for it. When the Order has no Issued Ticket because every Ticket was resold, it SHALL send nothing for it either: nothing of it is refunded, so no refund notice follows.

#### Scenario: Every ticket resold
- **WHEN** the notice runs for a Paid Order whose every Ticket was resold through official resale
- **THEN** nothing is sent for that Order

#### Scenario: Refunded before the notice
- **WHEN** the Order became Refunded before its notice read it
- **THEN** nothing is sent for that Order

#### Scenario: Event deleted before the notice
- **WHEN** Order.Get fails with NotFound because the Event was deleted with its Orders
- **THEN** nothing is sent for that Order and its notice is finished

### Requirement: Each Order's cancellation notice is sent once, on its own

Each Order's notice SHALL run on its own, so one Order's wait or failure never delays another's. SendEventCancelled SHALL send through EmailUseCase.Send, so a repeated announcement or a run again after a stop sends no second email. When Send fails, it SHALL end with that failure, which is reported for an admin.

#### Scenario: One Order waits for the mail service
- **WHEN** one Order's email keeps failing with Unavailable for an hour and another Order's address is accepted at once
- **THEN** the other fan is told without waiting

#### Scenario: Mail service refuses
- **WHEN** Order.SendCancellationEmail fails with InvalidArgument
- **THEN** that Order's notice ends with that failure and is reported for an admin

#### Scenario: Mail unavailable
- **WHEN** Order.SendCancellationEmail fails with Unavailable and the mail service later answers
- **THEN** the email is sent once
