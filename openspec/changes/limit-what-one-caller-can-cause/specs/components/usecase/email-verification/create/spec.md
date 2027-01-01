## ADDED Requirements

### Requirement: One address gets at most 3 verification emails in 60 minutes

Create SHALL record a VerificationEmail for the address, letter case ignored, whoever asks (LimitedAction.Record), with the limit of 3 in 60 minutes. When it does not fit, Create SHALL fail with ResourceExhausted and store and start nothing.

#### Scenario: Several Users name one address

- **WHEN** three Users asked for a code for `new@example.com` in the last 60 minutes and a fourth User asks for one
- **THEN** Create fails with ResourceExhausted and the address gets no fourth email

#### Scenario: Another address

- **WHEN** the limit of `new@example.com` is used up and a User asks for a code for `other@example.com`
- **THEN** the code is sent

### Requirement: One User asks for at most 10 verification emails in 24 hours

Create SHALL record a VerificationEmail for the User (LimitedAction.Record) with the limit of 10 in 24 hours, beside the limit of 3 in 10 minutes. When it does not fit, Create SHALL fail with ResourceExhausted and store and start nothing.

#### Scenario: Eleventh code in a day

- **WHEN** a User asked for 10 codes in the last 24 hours and asks for another
- **THEN** Create fails with ResourceExhausted and no email is sent

#### Scenario: Limit used up before a release

- **WHEN** a User asked for 3 codes in the last 5 minutes and the fan API is replaced by a new version
- **THEN** a fourth call still fails with ResourceExhausted
