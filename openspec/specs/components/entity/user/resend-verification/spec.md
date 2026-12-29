# User.ResendVerification

## Purpose

Issues a fresh verification code for the User linked to a given identity at the identity provider and sends it to the registered address, whether or not an earlier code exists.

## Requirements

### Requirement: Resending issues a fresh code

ResendVerification SHALL issue a new verification code and send it to the registered address of the User with the given provider user ID, even when no earlier code was ever issued. The email SHALL be the one SendVerification sends: in the User's preferred language (Japanese when none is set), in the name of Liverty Music, with a link to the email verification screen carrying the User and the new code.

#### Scenario: Earlier code exists

- **WHEN** ResendVerification runs for an unverified User with an earlier code
- **THEN** a new code is issued and emailed

#### Scenario: No earlier code

- **WHEN** ResendVerification runs for an unverified User who never received a code
- **THEN** a new code is issued and emailed

### Requirement: Resending fails when it cannot issue or send a code

ResendVerification SHALL fail with FailedPrecondition when the registered address of the User with the given provider user ID is already verified, with Unavailable when the identity provider cannot be reached or the email cannot be handed to the mail service, and with Internal on any other failure to issue or send.

#### Scenario: Already verified

- **WHEN** ResendVerification runs for a User whose address is already verified
- **THEN** it fails with FailedPrecondition and nothing is sent

#### Scenario: Other failure

- **WHEN** the code cannot be issued or sent for any other reason
- **THEN** it fails with Internal

### Requirement: The resent verification email carries its Email id

ResendVerification SHALL take an Email id and send the verification email carrying it, so Email.Find can report it.

#### Scenario: The email carries the Email id
- **WHEN** ResendVerification sends for an Email
- **THEN** Email.Find with that Email's id reports the email
