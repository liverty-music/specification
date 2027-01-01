# stories/change-email-address Specification

## Purpose

A fan changes the email address of their account, for example because the old mailbox is going away, without losing the account, its plan or its passkeys, and the owner of the old address is told.

```mermaid
eventmodeling
tf 01 ui Fan_Settings
tf 02 cmd EmailVerificationUseCase_Create
tf 03 cmd EmailVerificationUseCase_Send
tf 04 cmd UserUseCase_NotifyEmailChange
rf 05 ui Fan_EmailVerificationSheet ->> 03
tf 06 cmd EmailVerificationUseCase_Confirm
tf 07 evt User_EmailChanged
tf 08 cmd UserUseCase_ApplyEmailChange
tf 09 cmd UserUseCase_NotifyEmailChange
```

## Requirements

### Requirement: A fan moves the account to another address

A fan SHALL be able to change the account's email from Settings after signing in again. Until the code sent to the new address is typed, nothing about the account SHALL change. Afterwards the fan's follows, tickets, plan and passkeys SHALL be as before, and the new address SHALL be the one they sign in with, receive emails at and recover the account with.

#### Scenario: Changed

- **WHEN** a HALL fan changes `fan@example.com` to `new@example.com` and types the code sent there
- **THEN** the account's email is `new@example.com`, verified, the fan is still signed in and on HALL, and later payment emails go to `new@example.com`

#### Scenario: Never confirmed

- **WHEN** a fan asks to change the address and types no code within 1 hour
- **THEN** the account keeps `fan@example.com`

### Requirement: The old address learns of the change

When the old address was verified, it SHALL receive one email when a change to an address is requested, however many codes the fan asks for, and one when it is done, each with how to get help, so a fan whose account somebody else is changing can act.

#### Scenario: Not the fan

- **WHEN** somebody at the fan's unlocked and signed-in phone changes the address
- **THEN** the fan finds both emails at the old address with the support address

### Requirement: An address of another account is not taken over

A fan SHALL NOT be able to change to an address another account has, and SHALL NOT learn from the app that it has one before its code is typed. The owner of the address SHALL be told by email.

#### Scenario: Address with an account

- **WHEN** a fan asks to change to an address another account has
- **THEN** the app shows the code step as usual, the owner gets an email without a code, and neither account changes
