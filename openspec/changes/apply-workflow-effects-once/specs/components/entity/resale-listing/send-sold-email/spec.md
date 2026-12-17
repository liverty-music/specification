# Spec Delta

## MODIFIED Requirements

### Requirement: The sold email is sent as given
SendSoldEmail SHALL take a ResaleListing's id, an email address and the finished message, and send the message as an email to that address, tagged with the listing's id. It SHALL fail with InvalidArgument when the address or the message is empty and with Unavailable when mail cannot be sent, so it can be tried again. SendSoldEmail SHALL take an Email id and send the email carrying it, so Email.Find can report it.

#### Scenario: First send
- **WHEN** SendSoldEmail is called with an address and a message
- **THEN** one email is sent

#### Scenario: Mail unavailable
- **WHEN** sending fails
- **THEN** SendSoldEmail fails with Unavailable

#### Scenario: The email carries the Email id
- **WHEN** SendSoldEmail sends for an Email
- **THEN** Email.Find with that Email's id reports the email
