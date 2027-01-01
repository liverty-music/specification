# components/entity/user/send-email-change-notice Specification

## Purpose

Emails a User's old address that a change of the account's email was requested or done, so a change the fan did not make is noticed.

## Requirements

### Requirement: SendEmailChangeNotice tells the old address

SendEmailChangeNotice SHALL take the User, the old address, whether the change was requested or done, and its time. It SHALL send one email to the old address in the User's preferred language, stating which of the two happened and when, in Japan time. For a reader who did not ask for it, it SHALL give the support address and say to remove unknown passkeys in Settings. It SHALL NOT name the new address.

#### Scenario: Change requested

- **WHEN** SendEmailChangeNotice runs with requested for `fan@example.com`
- **THEN** one email reaches `fan@example.com` saying a change was requested and the address stays in use until the new one is confirmed

#### Scenario: Change done

- **WHEN** SendEmailChangeNotice runs with done for `fan@example.com`
- **THEN** one email reaches `fan@example.com` saying the account no longer uses it, with the support address

### Requirement: SendEmailChangeNotice reports what the mail service said

SendEmailChangeNotice SHALL take an Email id and send the email carrying it, so Email.Find can report it. It SHALL fail with Unavailable when the mail service cannot be reached and with Internal on any other failure to send.

#### Scenario: The email carries the Email id

- **WHEN** SendEmailChangeNotice sends for an Email
- **THEN** Email.Find with that Email's id reports the email

#### Scenario: Mail service down

- **WHEN** the mail service cannot be reached
- **THEN** SendEmailChangeNotice fails with Unavailable
