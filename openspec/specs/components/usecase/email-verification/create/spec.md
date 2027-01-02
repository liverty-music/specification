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

### Requirement: One address gets at most 3 verification emails in 60 minutes

Create SHALL accept at most 3 calls for one address in any 60 minutes, letter case ignored, whoever asks. A further call SHALL fail with ResourceExhausted and store and start nothing. Each running instance of the fan API counts for itself, as for "At most 3 verifications per 10 minutes per User".

#### Scenario: Several Users name one address

- **WHEN** three Users asked for a code for `new@example.com` in the last 60 minutes and a fourth User asks for one
- **THEN** Create fails with ResourceExhausted and the address gets no fourth email

#### Scenario: Another address

- **WHEN** the limit of `new@example.com` is used up and a User asks for a code for `other@example.com`
- **THEN** the code is sent

### Requirement: One User asks for at most 10 verification emails in 24 hours

Create SHALL accept at most 10 calls per User in any 24 hours, beside the limit of 3 in 10 minutes and counted in the same way. A further call SHALL fail with ResourceExhausted and store and start nothing.

#### Scenario: Eleventh code in a day

- **WHEN** a User asked for 10 codes in the last 24 hours and asks for another
- **THEN** Create fails with ResourceExhausted and no email is sent

### Requirement: The limits of the User come before the limit of the address

Create SHALL check both limits of the User before the limit of the address. A call that a limit of the User refuses SHALL NOT count for the address, so a User whose limit is used up cannot use up the limit of somebody's address.

#### Scenario: User over the limit names an address

- **WHEN** a User whose limit is used up calls Create 5 times for `new@example.com`, and then another User asks for a code for that address
- **THEN** the 5 calls fail with ResourceExhausted, and the other User's code is sent
