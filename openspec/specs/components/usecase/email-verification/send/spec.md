# components/usecase/email-verification/send Specification

## Purpose

EmailVerificationUseCase.Send sends the email of an EmailVerification: its code, or, when another User has the address, the explanation without a code.

```mermaid
sequenceDiagram
autonumber
participant UC as EmailVerificationUseCase.Send
participant EmailVerification
participant User
UC->>EmailVerification: Get
break gone, or 1 hour old
  Note over UC: finish without sending
end
UC->>User: Get "preferred language"
UC->>User: GetByEmail
alt another User has the address
  UC->>EmailVerification: SendAddressTakenEmail
else
  UC->>EmailVerification: SendCode
end
Note over UC: both sends go through EmailUseCase.Send
```

## Requirements

### Requirement: Send emails the code of the latest verification

Send SHALL run when EmailVerificationUseCase.Create starts it. It SHALL read the EmailVerification (EmailVerification.Get) and its User (User.Get), and send the code with EmailVerification.SendCode in the User's preferred language through EmailUseCase.Send. When either is gone or the EmailVerification is no longer usable, also when SendCode fails with FailedPrecondition, it SHALL finish without sending.

#### Scenario: Code sent

- **WHEN** Create starts Send for a User whose preferred language is `en`
- **THEN** one English email with the code reaches the EmailVerification's address

#### Scenario: Replaced before it was sent

- **WHEN** EmailVerification.Get fails with NotFound
- **THEN** nothing is sent and Send is finished

#### Scenario: Replaced between two tries

- **WHEN** EmailVerification.SendCode fails with Unavailable, the User asks for another code, and the next try fails with FailedPrecondition
- **THEN** Send is finished without an email and no admin is alerted

### Requirement: Send tells the owner of a taken address

When User.GetByEmail finds another User with the address, Send SHALL send EmailVerification.SendAddressTakenEmail instead of the code.

#### Scenario: Taken address

- **WHEN** another User has the EmailVerification's address
- **THEN** the address gets the email without a code, and no code is sent

### Requirement: Send stops when the code stops working

Send SHALL try an email that fails with Unavailable again until the EmailVerification is 1 hour old. After that, or on any other failure, it SHALL end with the failure, which is reported for an admin.

#### Scenario: Mail service back after 5 minutes

- **WHEN** EmailVerification.SendCode fails with Unavailable and the mail service answers 5 minutes later
- **THEN** the email is sent once

#### Scenario: Mail service down for an hour

- **WHEN** the mail service cannot be reached until the EmailVerification is 1 hour old
- **THEN** no email is sent any more and the failure is reported for an admin
