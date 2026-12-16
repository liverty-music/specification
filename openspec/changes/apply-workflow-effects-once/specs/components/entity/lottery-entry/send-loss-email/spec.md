# Spec Delta

## MODIFIED Requirements

### Requirement: The loss email is sent as given
SendLossEmail SHALL take a LotteryEntry's id, the email address of its Order's user and the finished message, and send the message as an email to that address, tagged with the entry's id. It SHALL fail with InvalidArgument when the address or the message is empty and with Unavailable when email cannot be sent. SendLossEmail SHALL take a delivery key and send the email through EmailDelivery.SendOnce with it, so calls with the same key send one email.

#### Scenario: Email sent
- **WHEN** SendLossEmail is called with an address and a message
- **THEN** one email with the message is sent to the address

#### Scenario: Mail unavailable
- **WHEN** email cannot be sent
- **THEN** SendLossEmail fails with Unavailable

#### Scenario: Called again with the same delivery key
- **WHEN** SendLossEmail is called again with the delivery key of an email that was sent
- **THEN** no second email is sent and it succeeds
