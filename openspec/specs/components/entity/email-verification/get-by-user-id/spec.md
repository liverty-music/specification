# components/entity/email-verification/get-by-user-id Specification

## Purpose

Reads the EmailVerification a User has in progress.

## Requirements

### Requirement: GetByUserID returns the User's EmailVerification

GetByUserID SHALL return the given User's EmailVerification, usable or not, and SHALL fail with NotFound when the User has none.

#### Scenario: One in progress

- **WHEN** the User asked for a code 10 minutes ago
- **THEN** that EmailVerification is returned

#### Scenario: None

- **WHEN** the User has no EmailVerification
- **THEN** GetByUserID fails with NotFound
