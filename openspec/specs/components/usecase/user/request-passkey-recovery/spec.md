# components/usecase/user/request-passkey-recovery Specification

## Purpose
UserUseCase.RequestPasskeyRecovery lets a person who cannot sign in ask for a passkey registration link by typing their email, without anyone learning from the answer, or from how long it takes, whether the address has an account.

## Requirements

### Requirement: RequestPasskeyRecovery answers the same for any address

RequestPasskeyRecovery SHALL take an email address and SHALL succeed in the same way whether or not the address belongs to a User. Neither the answer nor its timing SHALL depend on the read of the User.

#### Scenario: Address with no account

- **WHEN** RequestPasskeyRecovery runs for an address no User has
- **THEN** the call succeeds exactly as for a User's address and nothing is started

### Requirement: A recovery link is started for the matching User only

After it has answered, RequestPasskeyRecovery SHALL read the User with User.GetByEmail; when one is found it SHALL start UserUseCase.SendPasskeyRecoveryLink for that User, and when none is found it SHALL start nothing. The business key of the started work SHALL be the request itself: each request within the limits starts one SendPasskeyRecoveryLink.

#### Scenario: Address of a fan account

- **WHEN** RequestPasskeyRecovery runs for the email of a User
- **THEN** the call succeeds and SendPasskeyRecoveryLink is started for that User

### Requirement: A failed read or start does not fail the recovery request

A failure of RequestPasskeyRecovery to read the User or to start SendPasskeyRecoveryLink SHALL be logged and SHALL NOT fail the call.

#### Scenario: Store unavailable

- **WHEN** User.GetByEmail fails with Unavailable
- **THEN** the call still succeeds and the failure is logged

#### Scenario: Work cannot be started

- **WHEN** SendPasskeyRecoveryLink cannot be started for the User
- **THEN** the call still succeeds, the failure is logged and no link is sent

### Requirement: Requests per address and per client are limited

RequestPasskeyRecovery SHALL start at most 3 SendPasskeyRecoveryLink runs per address, letter case ignored, in any 60 minutes; a further request for that address within the window SHALL succeed without starting anything. Requests from one client SHALL be limited to 10 in any 60 minutes; a further request SHALL fail with ResourceExhausted and start nothing.

#### Scenario: Fourth request for one address

- **WHEN** 3 requests were made for an address in the last 60 minutes and a fourth arrives
- **THEN** the call succeeds and nothing is started

#### Scenario: Eleventh request from one client

- **WHEN** one client made 10 requests in the last 60 minutes and makes another
- **THEN** it fails with ResourceExhausted
