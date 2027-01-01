# components/entity/email-verification/count-attempt Specification

## Purpose

Counts an attempt against a User's EmailVerification before its code is compared, so attempts sent at once cannot exceed the limit.

## Requirements

### Requirement: CountAttempt counts before the code is compared

CountAttempt SHALL add one attempt to the given User's EmailVerification and return it. It SHALL fail with ResourceExhausted, adding nothing, when 5 attempts were made, and with NotFound when the User has none.

#### Scenario: First attempt

- **WHEN** CountAttempt runs for an EmailVerification with 0 attempts
- **THEN** it is returned with 1 attempt

#### Scenario: Sixth attempt

- **WHEN** CountAttempt runs for an EmailVerification with 5 attempts
- **THEN** it fails with ResourceExhausted

#### Scenario: Ten attempts at once

- **WHEN** 10 CountAttempts run at the same time for an EmailVerification with 0 attempts
- **THEN** 5 succeed and 5 fail with ResourceExhausted

#### Scenario: None in progress

- **WHEN** the User has no EmailVerification
- **THEN** CountAttempt fails with NotFound
