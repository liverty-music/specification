# components/entity/email-verification Specification

## Purpose

An EmailVerification is the one confirmation of an email address a User has in progress: the address, and the code that was emailed to it. It is for the User's own email or for an address the User wants to change to. It ends when the User confirms it or asks for another one.

| attribute | meaning | constraint |
|-----------|---------|------------|
| id | names the EmailVerification; its code follows from it | required, UUIDv7 |
| user | the User who confirms the address | required; at most one EmailVerification per User |
| email | the address the code is sent to | required; an email address of at most 165 characters |
| attempts | how many codes were tried against it | required; 0 to 5, starts at 0 |
| create time | when the User asked for it | required |

```mermaid
erDiagram
  User ||--o| EmailVerification : "confirms an address with"
```

## Requirements

### Requirement: The code is six digits only the email reveals

The code of an EmailVerification SHALL be 6 decimal digits that follow from its id and a secret key of the product: the same EmailVerification always has the same code. No stored record, log entry, analytics event or answer of a call SHALL hold a code.

#### Scenario: Same EmailVerification

- **WHEN** the code of one EmailVerification is worked out twice
- **THEN** both are the same 6 digits, leading zeros included

#### Scenario: Another key

- **WHEN** the code of an EmailVerification is worked out with another key
- **THEN** it does not follow from the first code

### Requirement: An EmailVerification works for 1 hour and 5 attempts

An EmailVerification SHALL be usable while it is less than 1 hour old. At most 5 codes SHALL be tried against it, right or wrong.

#### Scenario: Within the hour

- **WHEN** an EmailVerification is 59 minutes old
- **THEN** it is usable

#### Scenario: Too old

- **WHEN** an EmailVerification is 60 minutes old
- **THEN** it is not usable

### Requirement: An EmailVerification for another address is a change

An EmailVerification SHALL count as a change when its email differs from its User's email, letter case ignored.

#### Scenario: The User's own email

- **WHEN** a User with the email `fan@example.com` has an EmailVerification for `Fan@example.com`
- **THEN** it is not a change

#### Scenario: Another address

- **WHEN** a User with the email `fan@example.com` has an EmailVerification for `new@example.com`
- **THEN** it is a change
