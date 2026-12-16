# Spec Delta

## MODIFIED Requirements

### Requirement: The confirmation email is sent as given
SendConfirmationEmail SHALL take an Order's id, the email address of the Order's user and the finished message, and send the message as an email to that address, tagged with the Order's id. It SHALL fail with InvalidArgument when the address or the message is empty and with Unavailable when email cannot be sent. SendConfirmationEmail SHALL take a delivery key and send the email carrying it, so EmailDelivery.Find can report it.

#### Scenario: Email sent
- **WHEN** SendConfirmationEmail is called with an address and a message
- **THEN** one email with the message is sent to the address

#### Scenario: Mail unavailable
- **WHEN** email cannot be sent
- **THEN** SendConfirmationEmail fails with Unavailable

#### Scenario: The email carries the delivery key
- **WHEN** SendConfirmationEmail sends with a delivery key
- **THEN** EmailDelivery.Find with that key reports the email
