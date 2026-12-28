## ADDED Requirements

### Requirement: A condition that needs an admin is logged while the step is still tried again

When a requirement says an admin is told while a step is still being tried again, the process SHALL record that condition at ERROR in a line of its own once for every failed try, so an error alert sees it for as long as it holds. The failed try itself SHALL still be logged at WARNING or below ("A normal stop or a retry is not logged as an error").

#### Scenario: Admin needed while a step is tried again

- **WHEN** the release of a won ResaleEntry's card authorization fails with Unavailable after admission opened and is to be tried again
- **THEN** for that try one entry at ERROR says that the win is unresolved after admission opened, and the failed try is recorded at WARNING or below

#### Scenario: Condition lasting over several tries

- **WHEN** that release fails with Unavailable on two tries in a row after admission opened
- **THEN** two entries at ERROR say that the win is unresolved, one for each try

### Requirement: What a library logs goes through the process's log

What a library that a backend process uses logs SHALL be written as the process's own log lines are ("Every log line carries its severity"). A failure that the library reports while its caller still handles it, by returning it or trying again, SHALL be recorded at WARNING or below.

#### Scenario: Payment provider request fails

- **WHEN** a request to the payment provider fails and the provider's library logs the failure
- **THEN** that entry is recorded at WARNING or below

#### Scenario: Analytics event refused

- **WHEN** the analytics service refuses an event and its library logs the failure
- **THEN** that entry is recorded at WARNING or below

#### Scenario: Telemetry export fails

- **WHEN** sending metrics or traces fails
- **THEN** the failure is recorded at WARNING or below
