## ADDED Requirements

### Requirement: The token says whether the email is verified

For a user with an email address, the response SHALL also carry `email_verified`: true when the payload states the address as verified, and false when it states otherwise or nothing. For a machine user the response SHALL omit it.

#### Scenario: Verified address

- **WHEN** Zitadel posts the payload of a user whose email it holds as verified
- **THEN** `append_claims` contains `email_verified` with true

#### Scenario: Payload without the flag

- **WHEN** the payload names an email and says nothing about it being verified
- **THEN** `append_claims` contains `email_verified` with false

#### Scenario: Machine user

- **WHEN** the payload describes a machine user
- **THEN** `append_claims` contains no `email_verified`
