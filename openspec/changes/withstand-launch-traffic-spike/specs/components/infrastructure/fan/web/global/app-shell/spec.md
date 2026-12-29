# Spec Delta

## ADDED Requirements

### Requirement: A read the server could not take is sent again once

When a call of the fan app that only reads (a Get, List or Search call) fails with Unavailable, the app SHALL send it again once, after a random wait between 0.5 and 2 seconds, within the time limit of the call. When the second attempt fails too, the failure SHALL reach the fan through the normal error display. The random wait keeps many devices from sending again at the same moment, and the single attempt keeps an overloaded server from receiving more than twice its calls.

#### Scenario: The server was unavailable for a moment

- **WHEN** a read fails with Unavailable and its second attempt succeeds
- **THEN** the fan sees the result and no error

#### Scenario: The server stays unavailable

- **WHEN** both attempts of a read fail with Unavailable
- **THEN** the app sends it no third time and shows the error

#### Scenario: Many devices fail at once

- **WHEN** reads of 1,000 devices fail with Unavailable at the same moment
- **THEN** their second attempts are spread over the 1.5 seconds between the shortest and the longest wait

### Requirement: A call that changes something is not resent unasked

When a call that changes something fails with Unavailable, the app SHALL NOT send it again by itself, because the change may have taken effect before the call failed. The failure SHALL reach the fan through the normal error display. Only a screen whose own spec asks for a retry sends such a call again, at most once and after the same random wait as a read.

#### Scenario: Checkout confirmation fails

- **WHEN** `CheckoutService.Confirm` fails with Unavailable
- **THEN** the app sends it no second time and shows the error

#### Scenario: Hype level on My Artists

- **WHEN** a signed-in fan picks a hype level and saving fails with Unavailable
- **THEN** the app sends it once more after 0.5 to 2 seconds, and not a third time
