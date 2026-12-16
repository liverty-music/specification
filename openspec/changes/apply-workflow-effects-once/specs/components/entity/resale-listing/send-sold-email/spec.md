# Spec Delta

## MODIFIED Requirements

### Requirement: The sold email is sent as given
SendSoldEmail SHALL take a ResaleListing's id, an email address and the finished message, and send the message as an email to that address, tagged with the listing's id. It SHALL fail with InvalidArgument when the address or the message is empty and with Unavailable when mail cannot be sent, so it can be tried again. SendSoldEmail SHALL send the email once per ResaleListing: a call again for the same ResaleListing, also after a stop between the send and its record, SHALL send nothing and succeed. While it cannot yet tell whether an earlier call's email was sent, for at most 5 minutes after that call, it SHALL fail with Unavailable.

#### Scenario: First send
- **WHEN** SendSoldEmail is called with an address and a message
- **THEN** one email is sent

#### Scenario: Mail unavailable
- **WHEN** sending fails
- **THEN** SendSoldEmail fails with Unavailable

#### Scenario: Called again after the email was sent
- **WHEN** SendSoldEmail is called again for the same ResaleListing after its email was sent
- **THEN** no second email is sent and it succeeds

#### Scenario: Stopped before the send was recorded
- **WHEN** the process stops after the email was accepted and before that is recorded, and SendSoldEmail is called again
- **THEN** it finds the email was sent, sends nothing and succeeds

#### Scenario: Outcome not yet known
- **WHEN** SendSoldEmail is called again within 5 minutes of a call whose email cannot yet be found
- **THEN** it fails with Unavailable and sends nothing
