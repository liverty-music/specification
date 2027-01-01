## Purpose

A LimitedAction is one thing a caller made the product do that costs something every fan shares, such as an email or a paid search. Counting LimitedActions tells whether one more fits.

| attribute | meaning | constraint |
|-----------|---------|------------|
| action | what was done | required; one of VerificationEmail, PasskeyRecoveryEmail, PasskeyRecoveryRequest, SignInLinkEmail, SearchStartedByFan, ArtistRegistration, PaymentAttempt |
| subject | who or what it is counted for: a User, an email address, a client address, or the whole product | required; an email address and a client address are kept only in a form they cannot be read from |
| amount | how many it counts as | required; 1 or more |
| create time | when it was done | required |

```mermaid
erDiagram
  User ||--o{ LimitedAction : "is counted for"
```

## ADDED Requirements

### Requirement: A limit counts the amounts within its time

A limit SHALL be a number and a time. An action SHALL fit within a limit when the amounts of the LimitedActions with the same action and subject that are younger than that time, plus its own amount, are at most the number. An action with several limits SHALL fit only when it fits within each.

#### Scenario: Last one that fits

- **WHEN** the limit is 3 in 60 minutes and two LimitedActions of the subject are 10 and 50 minutes old
- **THEN** one more with the amount 1 fits

#### Scenario: Limit used up

- **WHEN** the limit is 3 in 60 minutes and three LimitedActions of the subject are 10, 20 and 50 minutes old
- **THEN** one more does not fit

#### Scenario: Oldest one has left the time

- **WHEN** the limit is 3 in 60 minutes and three LimitedActions of the subject are 10, 20 and 60 minutes old
- **THEN** one more fits

#### Scenario: Another subject

- **WHEN** the limit of one email address is used up
- **THEN** an action for another email address fits
