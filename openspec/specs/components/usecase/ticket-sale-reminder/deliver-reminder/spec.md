# components/usecase/ticket-sale-reminder/deliver-reminder Specification

## Purpose
TicketSaleReminderDeliveryUseCase.DeliverReminder issues one due ticket sale reminder (one fan, one TicketSale, one stage) as a notification to that fan. It first checks that this reminder has not already been sent, and it records the reminder as sent only after delivery succeeds or when the fan has no device. A check or a recording that fails with Unavailable is tried again; the delivery is never repeated for a failed recording.

## Requirements

### Requirement: Runs for each reminder the scan requests

DeliverReminder SHALL run when TicketSaleReminderUseCase.ScanDueReminders starts it for a reminder, with the fan, the TicketSale, the stage and the fan's linked event as input, once per fan, sale and stage. A request without a linked event SHALL be ignored without an error.

#### Scenario: Reminder requested
- **WHEN** ScanDueReminders starts an `APPLY_CLOSE_24H` reminder for a fan
- **THEN** DeliverReminder runs for that fan, sale and stage

#### Scenario: Empty request
- **WHEN** DeliverReminder receives a request without a linked event
- **THEN** nothing is delivered and it succeeds

### Requirement: A reminder already sent is not delivered again

DeliverReminder SHALL first call TicketSaleReminder.AlreadySent and deliver nothing when the reminder is already recorded as sent. When that check fails with Unavailable, it SHALL be tried again; any other failure ends DeliverReminder with it.

#### Scenario: Repeated request
- **WHEN** DeliverReminder receives a reminder that is already recorded as sent to the fan
- **THEN** nothing is delivered and it succeeds

#### Scenario: Check fails
- **WHEN** AlreadySent fails with Unavailable and then answers
- **THEN** the check is tried again and the delivery goes on

### Requirement: One sales reminder notification per reminder

DeliverReminder SHALL issue one notification of type sales_reminder to the fan, whose subject is the TicketSale, the stage and the fan's linked event, and read the delivery outcome NotificationUseCase.Deliver returns. When the notification cannot be recorded, DeliverReminder SHALL fail so the request runs again. The story stories/get-reminded-of-ticket-sale-milestones covers the whole flow from the due milestone to the fan's device.

#### Scenario: Delivered to a device
- **WHEN** DeliverReminder runs for a fan
- **THEN** one sales_reminder notification is issued for the fan naming the sale, the stage and the fan's linked event

### Requirement: The reminder is recorded as sent only when it reached the fan or cannot

DeliverReminder SHALL call TicketSaleReminder.RecordSent when the notification's outcome is Delivered, or Failed because the fan has no registered device. On any other failed outcome, which NotificationUseCase.Deliver returns only after its own tries, it SHALL record nothing. Recording SHALL be tried again while it fails with Unavailable; another failure ends DeliverReminder with it, and the delivery is not repeated.

#### Scenario: Accepted by a device
- **WHEN** the notification's outcome is Delivered
- **THEN** the reminder is recorded as sent

#### Scenario: No device
- **WHEN** the notification's outcome is Failed because the fan has no registered device
- **THEN** the reminder is recorded as sent

#### Scenario: Push fails
- **WHEN** the notification's outcome is Failed for any other reason
- **THEN** nothing is recorded and a later scan delivers nothing again

#### Scenario: Recording fails after delivery
- **WHEN** the reminder was delivered and RecordSent fails with Unavailable once
- **THEN** RecordSent is tried again and the reminder is not delivered again

### Requirement: The reminder names its milestone

The sales_reminder notification that DeliverReminder issues SHALL carry, in its message data, the TicketSale and the milestone the reminder is for, so that the fan's reaction can be told apart by milestone.

#### Scenario: Apply-close reminder
- **WHEN** DeliverReminder runs for the apply-close milestone of a sale
- **THEN** the issued notification's data names that sale and the apply-close milestone
