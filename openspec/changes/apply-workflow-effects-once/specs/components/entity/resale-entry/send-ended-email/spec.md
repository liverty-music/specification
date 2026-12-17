# Spec Delta

## MODIFIED Requirements

### Requirement: The ended email is sent as given

SendEndedEmail SHALL take a ResaleEntry's id, the fan's email address and a message, and send the message to that address, tagged with the entry's id. It SHALL fail with InvalidArgument when the address or the message is empty and with Unavailable when email cannot be sent. SendEndedEmail SHALL take an Email id and send the email carrying it, so Email.Find can report it.

#### Scenario: First send
- **WHEN** SendEndedEmail is called with an address and a message
- **THEN** the email is sent

#### Scenario: Mail unavailable
- **WHEN** email cannot be sent
- **THEN** SendEndedEmail fails with Unavailable

#### Scenario: The email carries the Email id
- **WHEN** SendEndedEmail sends for an Email
- **THEN** Email.Find with that Email's id reports the email
