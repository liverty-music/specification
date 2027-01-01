# components/usecase/email-verification/confirm Specification

## Purpose

EmailVerificationUseCase.Confirm checks the code the signed-in caller typed and makes the address of their EmailVerification their verified email.

## Requirements

### Requirement: Confirm accepts the code of the caller's own verification

Confirm SHALL take the caller's User and a code. It SHALL count the attempt (EmailVerification.CountAttempt), compare the code with that EmailVerification's, and when they are equal confirm it (EmailVerification.Confirm) and return the User. No other User's EmailVerification SHALL ever be looked at.

#### Scenario: Right code

- **WHEN** a User types the code that was emailed 10 minutes ago
- **THEN** the User's email is verified and the User is returned

#### Scenario: Code of another User

- **WHEN** a User types the code of another User's EmailVerification
- **THEN** Confirm fails with InvalidArgument and neither User changes

### Requirement: Confirm says why a code was refused

Confirm SHALL fail with InvalidArgument for a wrong code, and with FailedPrecondition when the caller has no usable EmailVerification, also when it ends while Confirm runs. ResourceExhausted from CountAttempt and AlreadyExists from EmailVerification.Confirm SHALL be returned unchanged. Every failure leaves the User unchanged.

#### Scenario: Wrong code

- **WHEN** the code does not match
- **THEN** Confirm fails with InvalidArgument and the attempt counts

#### Scenario: Older than 1 hour

- **WHEN** a User types the right code 61 minutes after asking for it
- **THEN** Confirm fails with FailedPrecondition

#### Scenario: Nothing in progress

- **WHEN** CountAttempt fails with NotFound
- **THEN** Confirm fails with FailedPrecondition

#### Scenario: Sixth attempt with the right code

- **WHEN** 5 wrong codes were tried and the right one follows
- **THEN** Confirm fails with ResourceExhausted

#### Scenario: Address taken meanwhile

- **WHEN** EmailVerification.Confirm fails with AlreadyExists
- **THEN** Confirm fails with AlreadyExists
