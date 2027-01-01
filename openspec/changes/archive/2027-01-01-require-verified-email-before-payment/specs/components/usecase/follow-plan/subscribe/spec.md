## ADDED Requirements

### Requirement: Subscribe needs a verified email

Subscribe SHALL read the fan (User.Get) before anything is started or stored and SHALL fail with FailedPrecondition when the fan's email is not verified, because the payment provider writes to that address about payments.

#### Scenario: Email not verified

- **WHEN** a fan on LiveHouse whose email is not verified subscribes to Hall
- **THEN** Subscribe fails with FailedPrecondition, no subscription is started and the payment provider gets no email address

#### Scenario: Email verified

- **WHEN** the same fan verifies the email and subscribes again
- **THEN** the subscription is started

### Requirement: An address changed during Subscribe is not overwritten

Reading the fan's email and setting it on the customer record SHALL NOT overlap with UserUseCase.ApplyEmailChange doing the same for that fan, so the customer record ends with the latest email.

#### Scenario: Email changed while Subscribe runs

- **WHEN** the fan's email changes to `new@example.com` between Subscribe storing the FollowPlan and setting the email address
- **THEN** the customer record ends with `new@example.com`
