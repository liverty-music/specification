# components/infrastructure/backend/process/database-conflicts Specification

## Purpose
How every backend process (an API server, the workflow worker or a job) reports a database change that the database undid because it conflicted with a concurrent change: as a failure the caller may try again, never as one that ends a workflow for good. It also covers how an admin learns of a deadlock, which the retry would otherwise hide.

## Requirements

### Requirement: A change undone by a concurrent conflict fails with Unavailable

When the database undoes all of a change because it conflicted with a concurrent change, the call that made the change SHALL fail with Unavailable. This covers two cases:
- a deadlock: two changes each waited for the other;
- a serialization failure: two changes could not be put in an order.

#### Scenario: RPC loses a deadlock

- **WHEN** a fan's call is undone because it deadlocked with a concurrent change
- **THEN** the call fails with Unavailable and nothing it changed is stored

### Requirement: A change undone by a conflict can be made again

A change that the database undoes because it conflicted with a concurrent change leaves nothing behind, so the same call made again starts from the current data. A workflow step that fails because of such a conflict is therefore tried again, as durable-workflows states for Unavailable. Any other caller handles it as it handles any other Unavailable failure.

Such a conflict SHALL NOT be reported with a code that a workflow step does not try again.

#### Scenario: Workflow step loses a deadlock

- **WHEN** the step of OrderUseCase.Issue that issues the tickets of a charged Order is undone because it deadlocked with a concurrent change
- **THEN** the step fails with Unavailable, is tried again after 1 second, and the tickets are issued without the workflow being reported for an admin

### Requirement: An admin is alerted of a deadlock

An admin SHALL be alerted in the alert chat when a deadlock happens in the backend's database. The caller tries the change again, so without the alert nobody learns that two changes take their locks in different orders.

#### Scenario: Deadlock between two changes

- **WHEN** the database ends one of two changes because each waited for the other
- **THEN** an admin is alerted
