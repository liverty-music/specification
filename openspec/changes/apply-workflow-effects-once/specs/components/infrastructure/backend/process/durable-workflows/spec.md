# Spec Delta

## ADDED Requirements

### Requirement: A step that runs again repeats no record and no email
A step that runs again after its process stopped SHALL NOT store a second Notification for the same request and SHALL NOT send a second email about the same Order, LotteryEntry, ResaleEntry, ResaleListing or passkey change. An email the mail service accepted MAY still be sent again when the service does not report it within 5 minutes, or when the step runs again more than 45 days later and the send was not recorded. A push sent by that step MAY be sent again; the device shows it in place of the earlier one.

#### Scenario: Worker killed after the Notification was stored
- **WHEN** the workflow worker is killed after a delivery stored its Notification and before the delivery finished, and starts again
- **THEN** one Notification exists for the delivery and the push is sent

#### Scenario: Worker killed after the email was accepted
- **WHEN** the workflow worker is killed after the email of a refunded Order was accepted and before that was recorded, and starts again
- **THEN** the fan receives one email

#### Scenario: Link emails
- **WHEN** a step that sends a verification link or a passkey registration link runs again
- **THEN** a newer link may be sent, and it works
