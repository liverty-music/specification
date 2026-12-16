# Spec Delta

## ADDED Requirements

### Requirement: A step that runs again repeats no record and no email
A step that runs again after its process stopped SHALL NOT store a second Notification for the same request. Every email a process sends SHALL be sent through EmailDelivery.Send with a delivery key that is the same each time that process runs for one request and different for every other request, so a step that runs again sends no second email. A push sent by that step MAY be sent again; the device shows it in place of the earlier one.

#### Scenario: Worker killed after the Notification was stored
- **WHEN** the workflow worker is killed after a delivery stored its Notification and before the delivery finished, and starts again
- **THEN** one Notification exists for the delivery and the push is sent

#### Scenario: Worker killed after the email was accepted
- **WHEN** the workflow worker is killed after the email of a refunded Order was accepted and before that was recorded, and starts again
- **THEN** the fan receives one email

#### Scenario: Two requests
- **WHEN** a fan asks for a passkey registration link twice
- **THEN** each request sends its own email
