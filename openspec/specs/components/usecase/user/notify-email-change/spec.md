# components/usecase/user/notify-email-change Specification

## Purpose

UserUseCase.NotifyEmailChange emails the old address of an account when a change of its email is requested and when it is done.

## Requirements

### Requirement: The old address is told when a change is requested

NotifyEmailChange SHALL run with requested when EmailVerificationUseCase.Create starts it, and send User.SendEmailChangeNotice to the User's old address through EmailUseCase.Send. It is separate from the email with the code: neither waits for the other or fails with it.

#### Scenario: Code cannot be sent

- **WHEN** the mail service refuses the new address
- **THEN** the old address still gets the notice

### Requirement: The old address is told when a change is done

NotifyEmailChange SHALL run with done for each User.EmailChanged whose previous email was verified, and send User.SendEmailChangeNotice to the previous email. A previous email that was not verified gets nothing. An announcement delivered twice is emailed once.

#### Scenario: Verified previous email

- **WHEN** User.EmailChanged is announced with the verified previous email `fan@example.com`
- **THEN** `fan@example.com` gets one email saying the change is done

#### Scenario: Unverified previous email

- **WHEN** the previous email was not verified
- **THEN** nothing is sent

#### Scenario: Delivered twice

- **WHEN** the same announcement is delivered twice
- **THEN** one email is sent

### Requirement: A notice for a removed account is not sent

NotifyEmailChange SHALL read the User with User.Get, and finish without sending when it fails with NotFound.

#### Scenario: Account deleted since

- **WHEN** User.Get fails with NotFound
- **THEN** nothing is sent and NotifyEmailChange is finished
