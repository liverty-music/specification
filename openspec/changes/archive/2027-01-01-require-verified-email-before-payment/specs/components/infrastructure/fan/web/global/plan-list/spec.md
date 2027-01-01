## ADDED Requirements

### Requirement: A first paid tier needs a verified email

When a LIVE HOUSE fan whose email is not verified chooses HALL or ARENA, the list SHALL open no payment confirmation sheet, SHALL say that the email address has to be verified first, and SHALL offer to open Settings. When the server refuses the request to pay with FailedPrecondition, the list SHALL read the User again and say the same when the email is not verified.

#### Scenario: Not verified

- **WHEN** a LIVE HOUSE fan whose email is not verified chooses HALL
- **THEN** no card is asked for, and the list says that the address has to be verified and offers Settings

#### Scenario: Refused by the server

- **WHEN** the server refuses the request to pay with FailedPrecondition and the User read again has an email that is not verified
- **THEN** the list says that the address has to be verified, and gives no other reason
