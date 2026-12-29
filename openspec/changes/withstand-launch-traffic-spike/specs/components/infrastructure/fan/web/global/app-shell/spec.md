# Spec Delta

## ADDED Requirements

### Requirement: A call the server could not take is sent again once

When a call of the fan app fails with Unavailable, the app SHALL send it again once, after a random wait between 0.5 and 2 seconds, within the time limit of the call. When the second attempt fails too, the failure SHALL reach the fan through the normal error display. The random wait keeps many devices from sending again at the same moment, and the single attempt keeps an overloaded server from receiving more than twice its calls.

#### Scenario: The server was unavailable for a moment

- **WHEN** a call fails with Unavailable and its second attempt succeeds
- **THEN** the fan sees the result and no error

#### Scenario: The server stays unavailable

- **WHEN** both attempts of a call fail with Unavailable
- **THEN** the app sends the call no third time and shows the error

#### Scenario: Many devices fail at once

- **WHEN** calls of 1,000 devices fail with Unavailable at the same moment
- **THEN** their second attempts are spread over the 1.5 seconds between the shortest and the longest wait
