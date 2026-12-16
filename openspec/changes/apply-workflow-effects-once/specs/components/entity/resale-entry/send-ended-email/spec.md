# Spec Delta

## MODIFIED Requirements

### Requirement: The ended email is sent as given

SendEndedEmail SHALL take a ResaleEntry's id, the fan's email address and a message, and send the message to that address, tagged with the entry's id. It SHALL fail with InvalidArgument when the address or the message is empty and with Unavailable when email cannot be sent. SendEndedEmail SHALL take a delivery key and send the email carrying it, so EmailDelivery.Find can report it.

#### Scenario: First send
- **WHEN** SendEndedEmail is called with an address and a message
- **THEN** the email is sent

#### Scenario: Mail unavailable
- **WHEN** email cannot be sent
- **THEN** SendEndedEmail fails with Unavailable

#### Scenario: The email carries the delivery key
- **WHEN** SendEndedEmail sends with a delivery key
- **THEN** EmailDelivery.Find with that key reports the email
