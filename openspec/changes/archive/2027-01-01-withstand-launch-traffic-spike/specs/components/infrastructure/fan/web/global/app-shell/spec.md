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

When a call that changes something fails with Unavailable or on a lost connection, the app, its service worker included, SHALL NOT send it again by itself, because the change may have taken effect. The failure SHALL reach the fan through the normal error display. Only a screen whose own spec asks for a retry sends such a call again, once. The guest data merge sends a follow it could not save again at a later start (`stories/merge-guest-data-on-signup`).

#### Scenario: Checkout confirmation fails

- **WHEN** `CheckoutService.Confirm` fails with Unavailable
- **THEN** the app sends it no second time and shows the error

#### Scenario: Hype level on My Artists

- **WHEN** a signed-in fan picks a hype level and saving fails with Unavailable
- **THEN** the app sends it once more, and not a third time

#### Scenario: Connection lost during a follow

- **WHEN** a signed-in fan follows an artist while the connection is lost, and the connection returns later
- **THEN** the app shows the error and sends the follow no more

## MODIFIED Requirements

### Requirement: A request that gets no answer fails within a bounded time

Every request the web apps (fan, admin, organizer) send to the backend SHALL fail after the default request timeout if no answer arrives, and the failure SHALL reach the user through the normal error display rather than leaving the screen waiting. The timeout is read from `/config.json`; when it is missing or not a positive number, it is 10 seconds and the app still starts. A timed-out request is not retried automatically, except where a screen's own spec asks for a second attempt.

#### Scenario: Backend does not answer

- **WHEN** a request gets no answer within the default timeout
- **THEN** it fails with DeadlineExceeded and the user sees the error

#### Scenario: Backend answers in time

- **WHEN** a request is answered within the default timeout
- **THEN** the answer is used unchanged

#### Scenario: No valid timeout configured

- **WHEN** `/config.json` has no timeout or a non-positive one
- **THEN** the timeout is 10 seconds and the app starts normally
