## ADDED Requirements

### Requirement: One address gets at most 3 verification emails in 60 minutes

Create SHALL accept at most 3 calls for one address in any 60 minutes, letter case ignored, whoever asks. A further call SHALL fail with ResourceExhausted and store and start nothing. Each running instance of the fan API counts for itself, as for "At most 3 verifications per 10 minutes per User".

#### Scenario: Several Users name one address

- **WHEN** three Users asked for a code for `new@example.com` in the last 60 minutes and a fourth User asks for one
- **THEN** Create fails with ResourceExhausted and the address gets no fourth email

#### Scenario: Another address

- **WHEN** the limit of `new@example.com` is used up and a User asks for a code for `other@example.com`
- **THEN** the code is sent

### Requirement: One User asks for at most 10 verification emails in 24 hours

Create SHALL accept at most 10 calls per User in any 24 hours, beside the limit of 3 in 10 minutes and counted in the same way. A further call SHALL fail with ResourceExhausted and store and start nothing.

#### Scenario: Eleventh code in a day

- **WHEN** a User asked for 10 codes in the last 24 hours and asks for another
- **THEN** Create fails with ResourceExhausted and no email is sent
