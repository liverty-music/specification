# components/entity/email-verification/confirm Specification

## Purpose

Makes the address of an EmailVerification its User's verified email and ends the EmailVerification.

## Requirements

### Requirement: Confirm makes the address the User's verified email

Confirm SHALL set the User's email to the EmailVerification's email, mark it verified, remove the EmailVerification and return the User. All of it happens or none. It SHALL fail with NotFound when no EmailVerification has the id.

#### Scenario: Own email confirmed

- **WHEN** Confirm runs for an EmailVerification of the User's own unverified email
- **THEN** the User's email is verified and the User has no EmailVerification

#### Scenario: New address confirmed

- **WHEN** Confirm runs for `new@example.com` and the User's email is `fan@example.com`
- **THEN** the User's email is `new@example.com` and verified

#### Scenario: Confirmed twice

- **WHEN** Confirm runs again with the same id
- **THEN** it fails with NotFound and nothing changes

### Requirement: Confirm refuses an address another User has

Confirm SHALL fail with AlreadyExists and change nothing when another User has the address, letter case ignored.

#### Scenario: Taken since the code was sent

- **WHEN** another User signed up with `New@example.com` before Confirm runs for `new@example.com`
- **THEN** Confirm fails with AlreadyExists and the User keeps their email

### Requirement: A changed email is announced with the change

When Confirm changes the User's email, it SHALL announce it (User.EmailChanged) with the User's id, the previous email and whether that one was verified. Both the change and the announcement are stored or neither is; when the announcement cannot be recorded, Confirm SHALL fail with Unavailable. Confirming the User's own email announces nothing.

#### Scenario: Changed from a verified email

- **WHEN** Confirm changes a verified `fan@example.com` to `new@example.com`
- **THEN** User.EmailChanged is announced once with `fan@example.com` as the verified previous email

#### Scenario: Own email

- **WHEN** Confirm confirms the User's own email
- **THEN** nothing is announced

#### Scenario: Announcement cannot be recorded

- **WHEN** the announcement of a changed email cannot be recorded
- **THEN** Confirm fails with Unavailable and the User keeps their email
