# components/usecase/email-verification/create Specification

## Purpose

EmailVerificationUseCase.Create starts the confirmation of an address for the signed-in caller: their own unverified email, or an address they want to change to.

## Requirements

### Requirement: Create starts one verification for the caller

Create SHALL take the caller's User and optionally an address. Without one it SHALL use the address of the User's EmailVerification (EmailVerification.GetByUserID), usable or not, and the User's email when there is none. It SHALL store the EmailVerification (EmailVerification.Create), start EmailVerificationUseCase.Send for it and return it. When the address is the User's email, letter case ignored, and already verified, it SHALL fail with FailedPrecondition and store nothing.

#### Scenario: Own email

- **WHEN** a User whose email is not verified calls Create without an address
- **THEN** an EmailVerification for the User's email is stored and Send is started for it

#### Scenario: New address

- **WHEN** a User calls Create with `new@example.com`
- **THEN** an EmailVerification for `new@example.com` is stored and the User's email is unchanged

#### Scenario: Another code for a new address

- **WHEN** a User whose code for `new@example.com` no longer works calls Create without an address
- **THEN** an EmailVerification for `new@example.com` is stored and Send is started for it

#### Scenario: Already verified

- **WHEN** a User whose email is verified, and who has no EmailVerification, calls Create without an address
- **THEN** it fails with FailedPrecondition and no email is sent

### Requirement: Create warns a verified old address of a change

When Create is given an address that makes the EmailVerification a change, and the User's email is verified, Create SHALL start UserUseCase.NotifyEmailChange with requested for the User's email. Another code for the same address starts no second notice. An address that was never verified gets none, because it may be a stranger's.

#### Scenario: Verified old address

- **WHEN** a User whose verified email is `fan@example.com` calls Create with `new@example.com`
- **THEN** NotifyEmailChange is started with requested for `fan@example.com`

#### Scenario: Another code

- **WHEN** that User then calls Create without an address
- **THEN** NotifyEmailChange is not started again

#### Scenario: Mistyped address corrected

- **WHEN** a User whose email is not verified calls Create with another address
- **THEN** NotifyEmailChange is not started

### Requirement: Create gives no hint that an address is taken

When another User has the address, Create SHALL answer as for any other address; the email Send sends tells the owner of the address.

#### Scenario: Taken address

- **WHEN** a User calls Create with an address another User has
- **THEN** it succeeds as for a free address

### Requirement: At most 3 verifications per 10 minutes per User

Create SHALL accept at most 3 calls per User in any 10 minutes, counting those that failed for another reason. A further call SHALL fail with ResourceExhausted, store and start nothing, and not count.

#### Scenario: Fourth call

- **WHEN** a User calls Create a fourth time within 10 minutes
- **THEN** it fails with ResourceExhausted, and the third call's code still works

### Requirement: A verification is stored only with its email started

Storing the EmailVerification and starting Send and NotifyEmailChange SHALL all happen or none. When one of them cannot, Create SHALL fail with that failure, and the User's earlier EmailVerification SHALL stay, so the app never waits for a code that nobody sends.

#### Scenario: Work cannot be started

- **WHEN** Send cannot be started because the store cannot be reached
- **THEN** Create fails with Unavailable and a code sent earlier still works
