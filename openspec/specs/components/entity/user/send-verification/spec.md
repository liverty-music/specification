# User.SendVerification

## Purpose

Sends a verification email to the registered address of the User linked to a given identity at the identity provider.

## Requirements

### Requirement: Sending a verification email

SendVerification SHALL send a verification email to the registered address of the User with the given provider user ID. The email SHALL be written in the User's preferred language (Japanese when none is set), SHALL be sent in the name of Liverty Music, and SHALL contain a link to the email verification screen that carries the User and a fresh code. It SHALL say that the link works for 1 hour and that the email can be ignored by someone who did not sign up.

#### Scenario: Unverified user

- **WHEN** SendVerification runs for a User whose address is not verified and whose preferred language is English
- **THEN** a verification email in English is sent to that address, with a link to the email verification screen

### Requirement: SendVerification fails when it cannot or need not send

When the registered address of the User with the given provider user ID is already verified, SendVerification SHALL send nothing and fail with FailedPrecondition. It SHALL fail with Unavailable when the identity provider cannot be reached or the email cannot be handed to the mail service, and with Internal on any other failure.

#### Scenario: Already verified

- **WHEN** SendVerification runs for a User whose address is already verified
- **THEN** it fails with FailedPrecondition and nothing is sent

#### Scenario: Sending fails

- **WHEN** the email cannot be handed to the mail service
- **THEN** SendVerification fails with Unavailable

### Requirement: The verification email carries its Email id

SendVerification SHALL take an Email id and send the verification email carrying it, so Email.Find can report it.

#### Scenario: The email carries the Email id
- **WHEN** SendVerification sends for an Email
- **THEN** Email.Find with that Email's id reports the email
