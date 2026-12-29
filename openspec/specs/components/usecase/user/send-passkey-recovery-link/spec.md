# components/usecase/user/send-passkey-recovery-link Specification

## Purpose
UserUseCase.SendPasskeyRecoveryLink sends the passkey registration link for each recovery request UserUseCase.RequestPasskeyRecovery starts, so the person who asked can register a new passkey on the device in hand.

## Requirements

### Requirement: Each recovery request sends one registration link

SendPasskeyRecoveryLink SHALL run when UserUseCase.RequestPasskeyRecovery starts it, with the User whose address was given. It SHALL read the User with User.Get and send the link with User.SendPasskeyRegistrationLink. When User.Get or User.SendPasskeyRegistrationLink fails with NotFound, or User.SendPasskeyRegistrationLink fails with FailedPrecondition, it SHALL log the outcome and finish without sending.

#### Scenario: Fan with a verified address

- **WHEN** RequestPasskeyRecovery starts SendPasskeyRecoveryLink for a User whose identity's address is verified
- **THEN** the User receives one email with a passkey registration link

#### Scenario: Unverified address

- **WHEN** User.SendPasskeyRegistrationLink fails with FailedPrecondition
- **THEN** no email is sent, the outcome is logged and the request is finished

#### Scenario: Account deleted since the request

- **WHEN** User.Get fails with NotFound
- **THEN** no email is sent and the request is finished

### Requirement: A failed registration link email is retried or reported

A read that fails with Unavailable in SendPasskeyRecoveryLink SHALL be tried again, and an unavailable send is repeated only by EmailUseCase.Send; a step tried again after a link was sent sends no second email, because SendPasskeyRecoveryLink sends through EmailUseCase.Send. Any other failure SHALL end SendPasskeyRecoveryLink with that failure, and it is reported for an admin.

#### Scenario: Mail service down

- **WHEN** User.SendPasskeyRegistrationLink fails with Unavailable and the mail service later answers
- **THEN** the email is sent once

#### Scenario: Mail service refuses

- **WHEN** User.SendPasskeyRegistrationLink fails with Internal
- **THEN** SendPasskeyRecoveryLink ends with that failure and is reported for an admin

#### Scenario: Stopped after the link was sent
- **WHEN** the process stops after the email was accepted and SendPasskeyRecoveryLink runs again
- **THEN** the User has one email and its link works
