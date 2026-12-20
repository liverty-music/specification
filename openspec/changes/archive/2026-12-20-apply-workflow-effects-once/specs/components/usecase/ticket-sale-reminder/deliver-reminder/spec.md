# Spec Delta

## MODIFIED Requirements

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
