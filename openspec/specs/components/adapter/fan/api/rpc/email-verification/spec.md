# components/adapter/fan/api/rpc/email-verification Specification

## Purpose

The fan-facing boundary of email verification: how it resolves the signed-in caller, when it asks for a fresh sign-in, and which usecase each call reaches.

## Requirements

### Requirement: Every call is the signed-in caller's own

Create, Get and Confirm SHALL fail with Unauthenticated without a valid sign-in token. They SHALL name no User and no EmailVerification: each SHALL resolve the caller's User through UserUseCase.ResolveCaller, return its failure unchanged, and act on that User.

#### Scenario: Not signed in

- **WHEN** a caller without a valid sign-in token calls Confirm with a right code
- **THEN** it fails with Unauthenticated and nothing is verified

#### Scenario: Caller has no account

- **WHEN** the caller's identity has no User
- **THEN** the call fails with NotFound

### Requirement: Create with an address needs a fresh sign-in

Create MAY carry an address. With one, it SHALL also carry the proof of sign-in UserService.Delete asks for. It SHALL fail with InvalidArgument when the address is not a well-formed address of at most 165 characters or the proof is missing, and with PermissionDenied when the proof is refused as Delete refuses it. Otherwise it SHALL run EmailVerificationUseCase.Create and return its outcome unchanged.

#### Scenario: Own email

- **WHEN** a signed-in caller calls Create without an address and without a proof
- **THEN** EmailVerificationUseCase.Create runs without an address

#### Scenario: New address with a fresh sign-in

- **WHEN** a caller calls Create with `new@example.com` and a proof of their own sign-in 2 minutes ago
- **THEN** EmailVerificationUseCase.Create runs for `new@example.com`

#### Scenario: Old sign-in

- **WHEN** the proof shows a sign-in 3 days ago
- **THEN** Create fails with PermissionDenied and nothing is sent

#### Scenario: No proof

- **WHEN** Create carries an address and no proof
- **THEN** it fails with InvalidArgument and nothing is sent

#### Scenario: Malformed address

- **WHEN** Create carries the address `not-an-address`
- **THEN** it fails with InvalidArgument and nothing is sent

### Requirement: An EmailVerification is returned without its code

Create and Get SHALL return the EmailVerification's email and create time, never its code or its attempts. Get SHALL run EmailVerificationUseCase.Get and return its outcome unchanged.

#### Scenario: Code just sent

- **WHEN** Create succeeds for `fan@example.com`
- **THEN** the response carries `fan@example.com` and the create time, and no code

#### Scenario: Nothing in progress

- **WHEN** EmailVerificationUseCase.Get fails with NotFound
- **THEN** Get fails with NotFound

### Requirement: Confirm takes six digits

Confirm SHALL fail with InvalidArgument, without the usecase running, when the code is not exactly 6 digits. Otherwise it SHALL run EmailVerificationUseCase.Confirm, return its failure unchanged and, on success, return the User as the user service does.

#### Scenario: Right code

- **WHEN** a caller confirms with the code from the email
- **THEN** the response carries the User with a verified email

#### Scenario: Five digits

- **WHEN** a caller confirms with `12345`
- **THEN** it fails with InvalidArgument and no attempt is counted
