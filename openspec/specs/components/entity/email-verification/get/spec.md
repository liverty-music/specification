# components/entity/email-verification/get Specification

## Purpose

Reads the EmailVerification with a given id, so that the code of exactly that one is emailed.

## Requirements

### Requirement: Get returns the EmailVerification

Get SHALL return the EmailVerification with the given id, and SHALL fail with NotFound when it was replaced, confirmed or never existed.

#### Scenario: Still in progress

- **WHEN** Get runs with the id of a User's EmailVerification
- **THEN** it is returned with its User, email, attempts and create time

#### Scenario: Replaced

- **WHEN** the User asked for another one since
- **THEN** Get with the earlier id fails with NotFound
