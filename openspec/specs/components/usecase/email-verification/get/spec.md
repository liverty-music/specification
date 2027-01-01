# components/usecase/email-verification/get Specification

## Purpose

EmailVerificationUseCase.Get tells the signed-in caller whether a code they were sent still works, and for which address, so the fan app can take up a verification it started earlier or on another device.

## Requirements

### Requirement: Get returns the caller's usable verification

Get SHALL read the caller's EmailVerification with EmailVerification.GetByUserID and return it. It SHALL fail with NotFound when there is none, when it is not usable any more, or when 5 attempts were made. It SHALL send nothing.

#### Scenario: Code sent 10 minutes ago

- **WHEN** the caller asked for a code 10 minutes ago and typed one wrong code
- **THEN** the EmailVerification is returned

#### Scenario: Expired

- **WHEN** the caller's EmailVerification is 1 hour old
- **THEN** Get fails with NotFound

#### Scenario: Attempts used up

- **WHEN** 5 codes were tried against it
- **THEN** Get fails with NotFound
