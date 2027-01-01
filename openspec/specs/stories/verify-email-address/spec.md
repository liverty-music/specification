# stories/verify-email-address Specification

## Purpose
A fan has a verified email address from the moment they sign up, by typing the code emailed to it before registering a passkey. A fan who signed up before the code was part of the sign-up verifies it from Settings. Payments and passkey recovery links go only to a verified address.

```mermaid
eventmodeling
tf 01 ui Fan_HostedLogin
tf 02 ui Fan_CodeScreen
tf 03 cmd UserUseCase_Create
tf 04 evt User_Created
rf 05 ui Fan_Settings
tf 06 cmd EmailVerificationUseCase_Create
tf 07 cmd EmailVerificationUseCase_Send
rf 08 ui Fan_EmailVerificationSheet ->> 07
tf 09 cmd EmailVerificationUseCase_Confirm
```

## Requirements

### Requirement: A fan verifies their address while signing up

A fan SHALL sign up by typing their email address, then the code emailed to it, and then registering a passkey. Every fan who signs up this way SHALL have a verified address from their first moment in the app, and SHALL NOT be asked for a code again before a payment or a passkey recovery.

#### Scenario: Sign up and pay

- **WHEN** a fan signs up with the code from the email and at once chooses HALL
- **THEN** Settings shows 確認済み, and the card form opens without asking for a code

### Requirement: An unfinished sign-up can be finished

A fan who left the sign-up at any point before the passkey was registered SHALL be able to sign up with the same address later, on any device. An address somebody else typed by mistake SHALL NOT keep the person it belongs to from signing up.

#### Scenario: Left to look for the email

- **WHEN** a fan typed their address, closed the browser, and signs up with the same address the next day
- **THEN** they get a new code and finish the sign-up

#### Scenario: Address typed by a stranger

- **WHEN** a stranger mistyped their own address as `fan@example.com` and left, and the person it belongs to signs up
- **THEN** that person finishes the sign-up, and the stranger has no access to the account

### Requirement: A fan from before verifies in Settings

A fan whose address is not verified, because they signed up before the code was part of the sign-up, SHALL be able to verify it from Settings with a 6-digit code. Until then a payment and a passkey recovery SHALL be refused. The payment provider SHALL never hold an address nobody verified.

#### Scenario: Stranger at the mistyped address

- **WHEN** a stranger receives the code sent to the mistyped address of such a fan and asks for a passkey recovery link for it
- **THEN** the address stays unverified and no link is sent

#### Scenario: Verified from Settings

- **WHEN** such a fan taps 「確認する」 in Settings and types the code from the email
- **THEN** the address is verified, and the fan can pay for a plan
