# components/entity/email-verification/send-address-taken-email Specification

## Purpose

Tells the owner of an address that it already has a Liverty Music account, when somebody tries to change another account's email to it. The person who tried is not told on the screen.

## Requirements

### Requirement: SendAddressTakenEmail explains without a code

SendAddressTakenEmail SHALL send one email to the EmailVerification's address, in the given language, saying that somebody tried to use the address for another account, that it already has an account, and that the reader can sign in with it or ignore the email. It SHALL hold no code. It SHALL take an Email id, and fail as SendCode does.

#### Scenario: Address with an account

- **WHEN** SendAddressTakenEmail runs for `taken@example.com`
- **THEN** one email without a code reaches `taken@example.com`

#### Scenario: The email carries the Email id

- **WHEN** SendAddressTakenEmail sends for an Email
- **THEN** Email.Find with that Email's id reports the email
