## ADDED Requirements

### Requirement: The fan API starts only with the key of the codes

Outside local development, the fan API SHALL NOT start without the secret key the codes of an EmailVerification follow from, because it could check no code.

#### Scenario: Key missing in the fan API

- **WHEN** the fan API starts in production without that key
- **THEN** it fails to start and names the missing setting
