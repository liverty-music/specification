## MODIFIED Requirements

### Requirement: A normal stop or a retry is not logged as an error

A backend process SHALL NOT log at ERROR when it stops normally, when its health endpoint stops as part of shutdown, or when it cleans up after a start that failed. A retry while waiting for a dependency SHALL be logged at WARNING. A failed try of a workflow step that is tried again SHALL be logged at WARNING or below, also by the workflow engine. When a requirement says an admin is told while a step is still being tried again, the process SHALL record that condition at ERROR in a line of its own, and the failed try itself stays at WARNING or below. A process that a step calls records a request that it failed as it records any failed request: it cannot know that its caller tries again, and the failure is its own. When a start fails, the failure itself SHALL be the only ERROR entry for that start.

#### Scenario: Normal shutdown

- **WHEN** the workflow worker is stopped during a rollout
- **THEN** no entry is recorded at ERROR

#### Scenario: Waiting for the database

- **WHEN** the workflow worker retries reaching the database during startup
- **THEN** each retry is recorded at WARNING

#### Scenario: Workflow step tried again

- **WHEN** a step of a workflow fails with Unavailable and succeeds on its next try
- **THEN** no entry is recorded at ERROR for the failed try

#### Scenario: Failed start

- **WHEN** a backend process gives up at startup
- **THEN** exactly one entry is recorded at ERROR for that start

#### Scenario: Admin needed while a step is tried again

- **WHEN** the release of a won ResaleEntry's card authorization fails with Unavailable after admission opened and is to be tried again
- **THEN** one entry at ERROR says that the win is unresolved after admission opened, and the failed try is recorded at WARNING or below
