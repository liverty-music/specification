## ADDED Requirements

### Requirement: A condition that needs an admin is logged while the step is still tried again

When a requirement says an admin is told while a step is still being tried again, the process SHALL record that condition at ERROR in a line of its own once for every failed try, so an error alert sees it for as long as it holds. The failed try itself SHALL still be logged at WARNING or below ("A normal stop or a retry is not logged as an error").

#### Scenario: Admin needed while a step is tried again

- **WHEN** the release of a won ResaleEntry's card authorization fails with Unavailable after admission opened and is to be tried again
- **THEN** for that try one entry at ERROR says that the win is unresolved after admission opened, and the failed try is recorded at WARNING or below

#### Scenario: Condition lasting over several tries

- **WHEN** that release fails with Unavailable on two tries in a row after admission opened
- **THEN** two entries at ERROR say that the win is unresolved, one for each try
