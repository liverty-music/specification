# components/usecase/user/reissue-email-verification Specification

## Purpose
UserUseCase.ReissueEmailVerification sends a fresh verification code for each resend request UserUseCase.ResendEmailVerification starts, so a fan who asked from Settings receives it.

## Requirements

### Requirement: Each resend request sends one fresh code to an unverified address

ReissueEmailVerification SHALL run when UserUseCase.ResendEmailVerification starts it, with the caller's User. It SHALL read the User with User.Get and send a fresh code with User.ResendVerification. When User.Get fails with NotFound, or User.ResendVerification fails with FailedPrecondition because the address is already verified, it SHALL finish without sending.

#### Scenario: Unverified address

- **WHEN** ResendEmailVerification starts ReissueEmailVerification for a User whose address is not verified
- **THEN** a fresh verification email is sent to that address

#### Scenario: Already verified

- **WHEN** User.ResendVerification fails with FailedPrecondition
- **THEN** nothing is sent and the request is finished

#### Scenario: Account deleted since the request

- **WHEN** User.Get fails with NotFound
- **THEN** nothing is sent and the request is finished

### Requirement: Nothing is sent when email verification is not configured

When email verification is not configured, ReissueEmailVerification SHALL log that and finish without sending.

#### Scenario: Verification not configured

- **WHEN** email verification is not configured in the process that runs ReissueEmailVerification
- **THEN** nothing is sent, the outcome is logged and the request is finished

### Requirement: A failed verification email is retried or reported

A read that fails with Unavailable in ReissueEmailVerification SHALL be tried again, and an unavailable send is repeated only by EmailUseCase.Send; a step tried again after a code was sent sends no second email, because ReissueEmailVerification sends through EmailUseCase.Send. Any other failure SHALL end ReissueEmailVerification with that failure, and it is reported for an admin.

#### Scenario: Identity provider down

- **WHEN** User.ResendVerification fails with Unavailable
- **THEN** EmailUseCase.Send tries again after its wait and the code is sent once the identity provider answers

#### Scenario: Identity provider refuses

- **WHEN** User.ResendVerification fails with Internal
- **THEN** ReissueEmailVerification ends with that failure and is reported for an admin

#### Scenario: Stopped after the code was sent
- **WHEN** the process stops after the email was accepted and ReissueEmailVerification runs again
- **THEN** the User has one email and its link works
