# Spec Delta

## MODIFIED Requirements

### Requirement: The cancellation notice

For one Paid Order, SendEventCancelled SHALL read:
- the Order with Order.Get, its user with User.Get and its event with Order.GetEventID;
- the event's concert with Concert.ListByIDs;
- the user's Tickets of that event with Ticket.ListByUserAndEvent, counting the Order's Issued Tickets.

It SHALL send, with Order.SendCancellationEmail to the user's email address and in the user's preferred language (Japanese when none), a message stating:
- the concert's title, date and venue, and that it is 中止 (cancelled);
- the number of the Order's Issued Tickets and their price, 税込 (tax-inclusive): the Order's amount divided by its ticket count, times that number;
- that this price is refunded to the card with the Order's card brand and last four digits, and that a second notice follows once the refund is made;
- when the Order has a Ticket resold through official resale (公式リセール), that the resold Ticket was already refunded at its sale.

After the email is sent, it SHALL start NotificationUseCase.Deliver for the user with a notification of type concert_cancelled whose subject is the Order, named after the type and the Order; tapped, it opens the event's page. A user with no registered browser receives the email only. When the Order is no longer Paid or no longer exists when it is read, SendEventCancelled SHALL send nothing for it. When the Order has no Issued Ticket because every Ticket was resold, it SHALL send nothing for it either: nothing of it is refunded, so no refund notice follows. When reading fails otherwise, that Order's notice SHALL fail and run again. It SHALL send through EmailDelivery.Send with the same delivery key each time, which tries an unavailable send again until it succeeds, also after hours; a repeated announcement or a run again after a stop sends no second email.

#### Scenario: Cancellation email
- **WHEN** the notice runs for a Paid 6000 yen Order of 2 Issued Tickets paid with a VISA card ending in 1234
- **THEN** the fan receives one email with the concert, that it is cancelled, 2 tickets, 6000 yen 税込 and the card VISA ending in 1234

#### Scenario: One ticket resold
- **WHEN** the notice runs for a 6000 yen Order of 2 Tickets, one of them resold
- **THEN** the email states 1 ticket and 3000 yen, and that the resold ticket was already refunded

#### Scenario: Fan allowed notifications
- **WHEN** the Order's user has a registered browser
- **THEN** a concert_cancelled notification is pushed and opens the event's page

#### Scenario: Every ticket resold
- **WHEN** the notice runs for a Paid Order whose every Ticket was resold through official resale
- **THEN** nothing is sent for that Order

#### Scenario: Refunded before the notice
- **WHEN** the Order became Refunded before its notice read it
- **THEN** nothing is sent for that Order

#### Scenario: Event deleted before the notice
- **WHEN** Order.Get fails with NotFound because the Event was deleted with its Orders
- **THEN** nothing is sent for that Order and its notice is finished

#### Scenario: Mail unavailable
- **WHEN** Order.SendCancellationEmail fails with Unavailable and the mail service later answers
- **THEN** the email is sent once
