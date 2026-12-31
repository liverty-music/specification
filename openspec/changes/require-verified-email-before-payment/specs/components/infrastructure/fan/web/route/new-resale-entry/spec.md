## ADDED Requirements

### Requirement: The card step needs a verified email

When a fan whose email is not verified reaches the card step, the screen SHALL ask for no card, SHALL say that the email address has to be verified first, and SHALL offer to open Settings. When AuthorizeCard fails with FailedPrecondition, the screen SHALL read the User again and say the same when the email is not verified, before it looks for another reason.

#### Scenario: Not verified

- **WHEN** a fan whose email is not verified continues from the personal details
- **THEN** no card is asked for, and the screen says that the address has to be verified and offers Settings

#### Scenario: Refused by the server

- **WHEN** AuthorizeCard fails with FailedPrecondition and the User read again has an email that is not verified
- **THEN** the screen says that the address has to be verified, and gives no other reason
