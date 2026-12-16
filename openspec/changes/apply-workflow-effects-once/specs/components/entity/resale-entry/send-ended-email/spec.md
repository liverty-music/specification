# Spec Delta

## MODIFIED Requirements

### Requirement: The ended email is sent as given

SendEndedEmail SHALL take a ResaleEntry's id, the fan's email address and a message, and send the message to that address, tagged with the entry's id. It SHALL fail with InvalidArgument when the address or the message is empty and with Unavailable when email cannot be sent. SendEndedEmail SHALL send the email once per ResaleEntry: a call again for the same ResaleEntry, also after a stop between the send and its record, SHALL send nothing and succeed. While it cannot yet tell whether an earlier call's email was sent, for at most 5 minutes after that call, it SHALL fail with Unavailable; after those 5 minutes, an earlier call's email that the mail service does not report SHALL be sent again. When it cannot ask the mail service, it SHALL fail with Unavailable and send nothing. A call that runs while another is sending the same email SHALL send nothing: it SHALL succeed when the mail service already reports that email and fail with Unavailable otherwise. The mail service reports an email for 45 days; after that an email whose send was not recorded may be sent again.

#### Scenario: First send
- **WHEN** SendEndedEmail is called with an address and a message
- **THEN** the email is sent

#### Scenario: Mail unavailable
- **WHEN** email cannot be sent
- **THEN** SendEndedEmail fails with Unavailable

#### Scenario: Called again after the email was sent
- **WHEN** SendEndedEmail is called again for the same ResaleEntry after its email was sent
- **THEN** no second email is sent and it succeeds

#### Scenario: Stopped before the send was recorded
- **WHEN** the process stops after the email was accepted and before that is recorded, and SendEndedEmail is called again
- **THEN** it finds the email was sent, sends nothing and succeeds

#### Scenario: Outcome not yet known
- **WHEN** SendEndedEmail is called again within 5 minutes of a call whose email cannot yet be found
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: The earlier email never arrived
- **WHEN** SendEndedEmail is called again more than 5 minutes after a call whose email the mail service does not report
- **THEN** the email is sent

#### Scenario: The mail service cannot be asked
- **WHEN** SendEndedEmail is called again after an unrecorded call and the mail service cannot be asked whether it was sent
- **THEN** it fails with Unavailable and sends nothing

#### Scenario: Two calls at once
- **WHEN** SendEndedEmail runs while another call is sending the email of the same ResaleEntry and the mail service does not report it yet
- **THEN** it fails with Unavailable and sends nothing
