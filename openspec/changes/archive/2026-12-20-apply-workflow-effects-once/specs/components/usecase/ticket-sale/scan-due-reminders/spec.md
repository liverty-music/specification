# Spec Delta

## MODIFIED Requirements

### Requirement: Delivery is delegated to DeliverReminder

ScanDueReminders SHALL NOT deliver reminders or record them as sent; it SHALL start TicketSaleReminderDeliveryUseCase.DeliverReminder for each requested reminder, with its fan, sale, stage and the fan's linked event. Each start SHALL be named after the fan, the sale and the stage, so a later run starts no reminder a second time.

#### Scenario: Reminder requested
- **WHEN** ScanDueReminders requests a reminder
- **THEN** DeliverReminder runs once for it and nothing is recorded as sent by the scan

#### Scenario: Run repeated in the same period
- **WHEN** the run of 18:30 is repeated at 18:37 and requests the same reminder again
- **THEN** DeliverReminder runs once for that fan, sale and stage

#### Scenario: Not yet recorded as sent
- **WHEN** the run of 18:30 requested a reminder whose push failed, and the run of 18:45 finds the stage still due and not recorded as sent
- **THEN** no second DeliverReminder starts for that fan, sale and stage
