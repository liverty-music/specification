## Purpose

Emails the code of an EmailVerification to its address.

## ADDED Requirements

### Requirement: SendCode emails the code and no link

SendCode SHALL send one email to the EmailVerification's address, in the given language and in the name of Liverty Music. The subject SHALL begin with the code. The body SHALL say to type it in the app, that it works for 1 hour, that Liverty Music never asks for it elsewhere and that the email can be ignored by someone who did not ask for it. The email SHALL hold no link that confirms the address.

#### Scenario: Japanese email

- **WHEN** SendCode runs with the language `ja` for an EmailVerification whose code is 012345
- **THEN** one Japanese email reaches the address, its subject begins with 012345, and no link in it confirms anything

### Requirement: SendCode reports what the mail service said

SendCode SHALL take an Email id and send the email carrying it, so Email.Find can report it. It SHALL fail with Unavailable when the mail service cannot be reached and with Internal on any other failure to send.

#### Scenario: The email carries the Email id

- **WHEN** SendCode sends for an Email
- **THEN** Email.Find with that Email's id reports the email

#### Scenario: Mail service down

- **WHEN** the mail service cannot be reached
- **THEN** SendCode fails with Unavailable
