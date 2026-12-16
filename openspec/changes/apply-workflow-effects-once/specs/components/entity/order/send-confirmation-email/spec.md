# Spec Delta

## MODIFIED Requirements

### Requirement: The confirmation email is sent as given
SendConfirmationEmail SHALL take an Order's id, the email address of the Order's user and the finished message, and send the message as an email to that address, tagged with the Order's id. It SHALL fail with InvalidArgument when the address or the message is empty and with Unavailable when email cannot be sent. SendConfirmationEmail SHALL send the email once per Order: a call again for the same Order, also after a stop between the send and its record, SHALL send nothing and succeed. While it cannot yet tell whether an earlier call's email was sent, for at most 5 minutes after that call, it SHALL fail with Unavailable; after those 5 minutes, an earlier call's email that the mail service does not report SHALL be sent again. When it cannot ask the mail service, it SHALL fail with Unavailable and send nothing. A call that runs while another is sending the same email SHALL send nothing: it SHALL succeed when the mail service already reports that email and fail with Unavailable otherwise. The mail service reports an email for 45 days; after that an email whose send was not recorded may be sent again.

#### Scenario: Email sent
- **WHEN** SendConfirmationEmail is called with an address and a message
- **THEN** one email with the message is sent to the address

#### Scenario: Mail unavailable
- **WHEN** email cannot be sent
- **THEN** SendConfirmationEmail fails with Unavailable

#### Scenario: Called again after the email was sent
- **WHEN** SendConfirmationEmail is called again for the same Order after its email was sent
- **THEN** no second email is sent and it succeeds

#### Scenario: Stopped before the send was recorded
- **WHEN** the process stops after the email was accepted and before that is recorded, and SendConfirmationEmail is called again
- **THEN** it finds the email was sent, sends nothing and succeeds

#### Scenario: Outcome not yet known
- **WHEN** SendConfirmationEmail is called again within 5 minutes of a call whose email cannot yet be found
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: The earlier email never arrived
- **WHEN** SendConfirmationEmail is called again more than 5 minutes after a call whose email the mail service does not report
- **THEN** the email is sent

#### Scenario: The mail service cannot be asked
- **WHEN** SendConfirmationEmail is called again after an unrecorded call and the mail service cannot be asked whether it was sent
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: Two calls at once
- **WHEN** SendConfirmationEmail runs while another call is sending the email of the same Order and the mail service does not report it yet
- **THEN** it fails with Unavailable and sends nothing
