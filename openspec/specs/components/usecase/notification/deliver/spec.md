# Deliver

## Purpose

NotificationUseCase.Deliver records a Notification for one fan, renders its message, pushes it to every browser the fan has registered, and returns whether at least one browser's push service accepted it. It runs for each notification requested for one fan. The record is kept whatever the outcome, so the fan finds every notification in the notification center.

## Requirements

### Requirement: The pushed message carries the notification id

Before sending, Deliver SHALL add the recorded Notification's id and its type to the rendered message's data, keeping the rest of the message unchanged, and send that same message to each of the fan's browsers. A sales_reminder message's data SHALL also name its TicketSale and reminder stage.

#### Scenario: Message identifies its notification

- **WHEN** a Notification is recorded with a new id
- **THEN** the message pushed to every browser of the fan carries that id

#### Scenario: Message names its type

- **WHEN** Deliver records a Notification of type sales_reminder
- **THEN** the message pushed to every browser of the fan carries the type sales_reminder, its TicketSale and its stage

### Requirement: Push to every browser of the fan

Deliver SHALL send the message (PushSubscription.Send) to every PushSubscription of the fan (PushSubscription.ListByUserIDs). The outcome SHALL be Delivered when at least one send is accepted, and Failed otherwise: with the reason "no active push subscription" when the fan has none, with the listing error when the subscriptions cannot be read, and with the reason of the last failed send when every send fails. Each send SHALL be given the Notification's grouping tag.

#### Scenario: One of two browsers accepts

- **WHEN** the fan has two browsers and one send is accepted while the other fails
- **THEN** the outcome is Delivered

#### Scenario: No browser registered

- **WHEN** the fan has no PushSubscription
- **THEN** the outcome is Failed with the reason "no active push subscription"

#### Scenario: Every send fails

- **WHEN** every send fails
- **THEN** the outcome is Failed with the reason of the last failure

#### Scenario: The tag is passed on
- **WHEN** Deliver sends a Notification
- **THEN** every send is given that Notification's grouping tag

### Requirement: Each browser's send runs on its own and is tried again

Each browser's send of Deliver SHALL run on its own, so one browser's failure or wait never delays another's. A send that fails with Unavailable or DeadlineExceeded SHALL be tried again for up to 24 hours.

#### Scenario: Push service down for a minute
- **WHEN** a browser's push service answers 503 and accepts the send a minute later
- **THEN** that browser gets the message once

### Requirement: Cancelling Deliver does not stop a send already started

When Deliver is cancelled before it starts the sends, none SHALL be made; a send already started SHALL go on to its own end.

#### Scenario: Cancelled after one accepted send

- **WHEN** Deliver is cancelled after the first of three sends was accepted and while the other two are being tried again
- **THEN** the two go on until they are accepted or 24 hours have passed

#### Scenario: Cancelled before the sends start
- **WHEN** Deliver is cancelled before it starts any send
- **THEN** no send is made

### Requirement: A send that fails for good is reported or its browser removed

When Deliver sends to a fan's browsers, a send that fails for good with anything other than NotFound SHALL be reported for an admin, and Deliver SHALL still succeed with the outcome of all the sends. A PushSubscription whose send fails with NotFound SHALL be removed through PushSubscription.DeleteGone, only that fan's browser, so the removal is not counted as the fan unsubscribing.

#### Scenario: Browser gone

- **WHEN** a send fails with NotFound
- **THEN** that PushSubscription is removed without an unsubscription being announced, and the fan's other browsers keep theirs

#### Scenario: One send refused
- **WHEN** one browser's send fails with Internal and the other's is accepted
- **THEN** the outcome is Delivered and the failed send is reported for an admin

### Requirement: Runs for each requested notification

Deliver SHALL run once for each notification that NotificationUseCase.NotifyNewConcerts, TicketSaleAnnouncementUseCase.AnnounceDiscoveredSale, TicketSaleReminderDeliveryUseCase.DeliverReminder, NotificationUseCase.SendOrderConfirmation, NotificationUseCase.SendLotteryLoss, NotificationUseCase.SendResaleEntryEnded, NotificationUseCase.SendEventCancelled or NotificationUseCase.SendOrderRefunded starts for one fan, with that fan, the notification type and the subject.

#### Scenario: Notification requested

- **WHEN** NotifyNewConcerts starts a new_concerts notification for a fan
- **THEN** Deliver runs for that fan with the type new_concerts and the requested subject

#### Scenario: Purchase notification requested

- **WHEN** SendOrderConfirmation starts the push of a won lottery entry's Order
- **THEN** Deliver runs for the Order's user with the type lottery_win

#### Scenario: Discovered sale announced

- **WHEN** AnnounceDiscoveredSale starts a ticket_sale_announcement notification for a fan
- **THEN** Deliver runs for that fan with the type ticket_sale_announcement

#### Scenario: Lottery loss sent

- **WHEN** SendLotteryLoss starts the push telling a fan their entry lost
- **THEN** Deliver runs for the fan of the entry's Order with the type lottery_loss

#### Scenario: Resale entry ended

- **WHEN** SendResaleEntryEnded starts the push telling a fan their resale entry lapsed
- **THEN** Deliver runs for that fan with the type resale_entry_lapsed

#### Scenario: Cancellation sent

- **WHEN** SendEventCancelled starts the push telling a fan their concert is cancelled
- **THEN** Deliver runs for the Order's user with the type concert_cancelled

#### Scenario: Refund sent

- **WHEN** SendOrderRefunded starts the push telling a fan their Order was refunded
- **THEN** Deliver runs for the Order's user with the type order_refunded

### Requirement: A failed Deliver is processed again for that fan alone

A start of Deliver repeated under the same name runs nothing new. When a started Deliver fails, that notification SHALL be processed again; a failure for one fan's notification SHALL NOT affect the notifications of any other fan.

#### Scenario: Recording fails for one request

- **WHEN** Deliver fails because the Notification for one of three started fans cannot be recorded
- **THEN** that fan's notification is processed again and the other two fans' notifications are unaffected

### Requirement: Deliver sends nothing when its subject is invalid or cannot be read

Deliver SHALL take a fan, a notification type and a subject. It SHALL fail with InvalidArgument when the subject is invalid for the type. When a record the subject names no longer exists, Deliver SHALL record and send nothing, and succeed with the outcome Failed and the reason "subject no longer exists". When another read fails, Deliver SHALL fail with that error and send nothing, so the request is processed again.

#### Scenario: Subject missing a record

- **WHEN** Deliver is called for type lottery_loss without a LotteryEntry
- **THEN** it fails with InvalidArgument and nothing is recorded or sent

#### Scenario: Subject deleted before delivery

- **WHEN** the Order a concert_cancelled request names no longer exists
- **THEN** nothing is recorded or sent and Deliver succeeds with Failed and the reason "subject no longer exists"

### Requirement: Render and record before sending

Deliver SHALL take a fan, a notification type and a subject. It SHALL read the records the subject names and the fan's follows, and render the Notification's message, before recording or sending anything. It SHALL then record the Notification through Notification.Create before sending anything; when recording fails, Deliver SHALL fail with that error and send nothing, so the request is processed again.

#### Scenario: Recording fails

- **WHEN** the Notification cannot be recorded
- **THEN** Deliver fails and no browser is sent the message

### Requirement: The outcome is returned and logged, not stored

Deliver SHALL return the outcome, with its failure reason when Failed, to its caller, and SHALL log it for usage analytics with the fan, the type and, when one was recorded, the Notification's id. The outcome SHALL NOT be stored on the Notification, and a Failed outcome SHALL NOT fail Deliver.

#### Scenario: Delivery failed

- **WHEN** every send fails
- **THEN** Deliver succeeds, returns Failed with the reason, and the stored Notification is unchanged

#### Scenario: Delivered

- **WHEN** a send is accepted
- **THEN** Deliver returns Delivered and logs the delivery for analytics
