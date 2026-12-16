# Spec Delta

## MODIFIED Requirements

### Requirement: SendCancellationEmail tells the user the concert is cancelled

SendCancellationEmail SHALL take an Order, an email address and a finished message, and SHALL send one email to that address. It SHALL fail with InvalidArgument when the address or the message is empty, and with Unavailable when email cannot be sent. SendCancellationEmail SHALL send the email once per Order: a call again for the same Order, also after a stop between the send and its record, SHALL send nothing and succeed. While it cannot yet tell whether an earlier call's email was sent, for at most 5 minutes after that call, it SHALL fail with Unavailable; after those 5 minutes, an earlier call's email that the mail service does not report SHALL be sent again. When it cannot ask the mail service, it SHALL fail with Unavailable and send nothing. A call that runs while another is sending the same email SHALL send nothing: it SHALL succeed when the mail service already reports that email and fail with Unavailable otherwise. The mail service reports an email for 45 days; after that an email whose send was not recorded may be sent again.

#### Scenario: Email sent
- **WHEN** SendCancellationEmail runs for an Order with an address and a message
- **THEN** one email with that message reaches the address

#### Scenario: Address missing
- **WHEN** SendCancellationEmail runs with an empty address
- **THEN** it fails with InvalidArgument and nothing is sent

#### Scenario: Message missing
- **WHEN** SendCancellationEmail runs with an empty message
- **THEN** it fails with InvalidArgument and nothing is sent

#### Scenario: Mail unavailable
- **WHEN** email cannot be sent
- **THEN** SendCancellationEmail fails with Unavailable

#### Scenario: Called again after the email was sent
- **WHEN** SendCancellationEmail is called again for the same Order after its email was sent
- **THEN** no second email is sent and it succeeds

#### Scenario: Stopped before the send was recorded
- **WHEN** the process stops after the email was accepted and before that is recorded, and SendCancellationEmail is called again
- **THEN** it finds the email was sent, sends nothing and succeeds

#### Scenario: Outcome not yet known
- **WHEN** SendCancellationEmail is called again within 5 minutes of a call whose email cannot yet be found
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: The earlier email never arrived
- **WHEN** SendCancellationEmail is called again more than 5 minutes after a call whose email the mail service does not report
- **THEN** the email is sent

#### Scenario: The mail service cannot be asked
- **WHEN** SendCancellationEmail is called again after an unrecorded call and the mail service cannot be asked whether it was sent
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: Two calls at once
- **WHEN** SendCancellationEmail runs while another call is sending the email of the same Order and the mail service does not report it yet
- **THEN** it fails with Unavailable and sends nothing
