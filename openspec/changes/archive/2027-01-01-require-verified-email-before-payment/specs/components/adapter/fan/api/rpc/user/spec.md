## REMOVED Requirements

### Requirement: ResendEmailVerification is decided by the usecase
**Reason**: The call is gone.
**Migration**: Replaced by EmailVerificationService.Create.

### Requirement: VerifyEmail checks the link and hands it to the usecase
**Reason**: The call is gone; emails carry no link.
**Migration**: Replaced by EmailVerificationService.Confirm.

## MODIFIED Requirements

### Requirement: Every user call requires a signed-in caller

Every call to the user service except RequestPasskeyRecovery SHALL fail with Unauthenticated when the caller presents no valid sign-in token or the token names no identity, before the request is looked at further. RequestPasskeyRecovery SHALL be accepted without a sign-in token, because it serves people who cannot sign in.

#### Scenario: Not signed in

- **WHEN** a caller without a valid sign-in token calls any user service call other than RequestPasskeyRecovery
- **THEN** it fails with Unauthenticated and nothing is read or changed

#### Scenario: Recovery request without sign-in

- **WHEN** a caller without a sign-in token calls RequestPasskeyRecovery
- **THEN** the call is handled and does not fail with Unauthenticated

#### Scenario: Email verification without sign-in

- **WHEN** a caller without a sign-in token wants to verify an email address
- **THEN** no user service call does it, and EmailVerificationService.Confirm fails with Unauthenticated

### Requirement: Per-user calls act only on the caller's own account

Get, Update, SetPreferredLanguage, SetHome, ListDeletionBlockers and Delete SHALL name no User: the request carries no User id, and each call acts on the signed-in caller's own User. They SHALL resolve the caller's User from the caller's sign-in identity through UserUseCase.ResolveCaller and return its failure unchanged, NotFound when the caller has no User, before any other read or any change.

#### Scenario: Own account

- **WHEN** a signed-in caller calls Get, SetPreferredLanguage or SetHome
- **THEN** the call proceeds for the caller's User

#### Scenario: Another user's account

- **WHEN** a signed-in caller wants to read or change another User's account
- **THEN** no user service call accepts that User, and every call reads or changes only the caller's own User

#### Scenario: Missing user id

- **WHEN** a signed-in caller calls Get, SetPreferredLanguage or SetHome, whose requests carry no User id
- **THEN** the call acts on the caller's own User and does not fail for a missing User id

#### Scenario: Caller has no account

- **WHEN** the signed-in caller's identity has no User
- **THEN** the call fails with NotFound

#### Scenario: Deleting only oneself

- **WHEN** a signed-in caller calls Delete
- **THEN** only the caller's own User can be deleted, and no request names another User

## ADDED Requirements

### Requirement: A returned User says whether its email is verified

Every user service call that returns a User SHALL also return whether the User's email is verified, so the fan app knows it before a payment without another call.

#### Scenario: Email not verified

- **WHEN** Get returns a User whose email is not verified
- **THEN** the response says that the email is not verified

### Requirement: Create takes the verified state from the sign-in token

Create SHALL tell UserUseCase.Create whether the email is verified as the caller's sign-in token states it (`email_verified`), and never from the request. A token that does not state it SHALL count as not verified.

#### Scenario: Token says verified

- **WHEN** a caller whose token carries `email_verified` with true calls Create
- **THEN** UserUseCase.Create is given the email as verified

#### Scenario: Token does not say

- **WHEN** a caller whose token carries no `email_verified` calls Create
- **THEN** UserUseCase.Create is given the email as not verified
