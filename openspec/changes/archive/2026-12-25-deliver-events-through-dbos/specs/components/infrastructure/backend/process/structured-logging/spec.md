## ADDED Requirements

### Requirement: A normal stop or a retry is not logged as an error

A backend process SHALL NOT log at ERROR when it stops normally, when its health endpoint stops as part of shutdown, or when it cleans up after a start that failed. A retry while waiting for a dependency SHALL be logged at WARNING. A failed try of a workflow step that is tried again SHALL be logged at WARNING or below, also by the workflow engine. A process that a step calls records a request that it failed as it records any failed request: it cannot know that its caller tries again, and the failure is its own. When a start fails, the failure itself SHALL be the only ERROR entry for that start.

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

## REMOVED Requirements

### Requirement: Normal stops and retries are not errors

**Reason**: The message broker and the event consumer are removed.

**Migration**: replaced by "A normal stop or a retry is not logged as an error".
