# Spec Delta

## MODIFIED Requirements

### Requirement: The loss email is sent as given
SendLossEmail SHALL take a LotteryEntry's id, the email address of its Order's user and the finished message, and send the message as an email to that address, tagged with the entry's id. It SHALL fail with InvalidArgument when the address or the message is empty and with Unavailable when email cannot be sent. SendLossEmail SHALL send the email once per LotteryEntry: a call again for the same LotteryEntry, also after a stop between the send and its record, SHALL send nothing and succeed. While it cannot yet tell whether an earlier call's email was sent, for at most 5 minutes after that call, it SHALL fail with Unavailable; after those 5 minutes, an earlier call's email that the mail service does not report SHALL be sent again. When it cannot ask the mail service, it SHALL fail with Unavailable and send nothing. A call that runs while another is sending the same email SHALL send nothing: it SHALL succeed when the mail service already reports that email and fail with Unavailable otherwise. The mail service reports an email for 45 days; after that an email whose send was not recorded may be sent again.

#### Scenario: Email sent
- **WHEN** SendLossEmail is called with an address and a message
- **THEN** one email with the message is sent to the address

#### Scenario: Mail unavailable
- **WHEN** email cannot be sent
- **THEN** SendLossEmail fails with Unavailable

#### Scenario: Called again after the email was sent
- **WHEN** SendLossEmail is called again for the same LotteryEntry after its email was sent
- **THEN** no second email is sent and it succeeds

#### Scenario: Stopped before the send was recorded
- **WHEN** the process stops after the email was accepted and before that is recorded, and SendLossEmail is called again
- **THEN** it finds the email was sent, sends nothing and succeeds

#### Scenario: Outcome not yet known
- **WHEN** SendLossEmail is called again within 5 minutes of a call whose email cannot yet be found
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: The earlier email never arrived
- **WHEN** SendLossEmail is called again more than 5 minutes after a call whose email the mail service does not report
- **THEN** the email is sent

#### Scenario: The mail service cannot be asked
- **WHEN** SendLossEmail is called again after an unrecorded call and the mail service cannot be asked whether it was sent
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: Two calls at once
- **WHEN** SendLossEmail runs while another call is sending the email of the same LotteryEntry and the mail service does not report it yet
- **THEN** it fails with Unavailable and sends nothing
