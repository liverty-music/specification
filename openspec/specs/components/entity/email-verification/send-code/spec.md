# components/entity/email-verification/send-code Specification

## Purpose

Emails the code of an EmailVerification to its address.

## Requirements

### Requirement: SendCode emails the code and no link

SendCode SHALL send one email to the EmailVerification's address, in the given language and in the name of Liverty Music. The subject SHALL begin with the code. The body SHALL say to type it in the app, that it works for 1 hour, that Liverty Music never asks for it elsewhere and that the email can be ignored by someone who did not ask for it. The email SHALL hold no link that confirms the address.

#### Scenario: Japanese email

- **WHEN** SendCode runs with the language `ja` for an EmailVerification whose code is 012345
- **THEN** one Japanese email reaches the address, its subject begins with 012345, and no link in it confirms anything

### Requirement: SendCode sends no code that stopped working

SendCode SHALL fail with FailedPrecondition and send nothing when, at the time of the send, the EmailVerification was replaced or confirmed or is not usable. A send tried again after the mail service was down therefore never brings a fan an old code after a newer one.

#### Scenario: Replaced while the mail service was down

- **WHEN** a send is tried again after the User asked for another code
- **THEN** SendCode fails with FailedPrecondition and only the newer code reaches the fan

### Requirement: SendCode reports what the mail service said

SendCode SHALL take an Email id and send the email carrying it, so Email.Find can report it. It SHALL fail with Unavailable when the mail service cannot be reached and with Internal on any other failure to send.

#### Scenario: The email carries the Email id

- **WHEN** SendCode sends for an Email
- **THEN** Email.Find with that Email's id reports the email

#### Scenario: Mail service down

- **WHEN** the mail service cannot be reached
- **THEN** SendCode fails with Unavailable
