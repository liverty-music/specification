## Purpose

How every backend process (an API server, an event consumer, the workflow worker or a job) reports a database change that the database undid because it conflicted with a concurrent change, so that the change is tried again instead of ending the call or the workflow.

## ADDED Requirements

### Requirement: A change undone by a concurrent conflict fails with Unavailable

When the database undoes all of a change because it conflicted with a concurrent change, the call that made the change SHALL fail with Unavailable. This covers two cases:
- a deadlock: two changes each waited for the other;
- a serialization failure: two changes could not be put in an order.

The change leaves nothing behind, so the same call made again starts from the current data. Every caller that already tries Unavailable again therefore tries this failure again:
- a workflow step, as durable-workflows states;
- the fan web app, which tries again up to 3 times.

Such a conflict SHALL NOT be reported as an error that is not tried again.

#### Scenario: Workflow step loses a deadlock

- **WHEN** the step of OrderUseCase.Issue that issues the tickets of a charged Order is undone because it deadlocked with a concurrent change
- **THEN** the step fails with Unavailable, is tried again after 1 second, and the tickets are issued without the workflow being reported for an admin

#### Scenario: RPC loses a deadlock

- **WHEN** a fan's call is undone because it deadlocked with a concurrent change
- **THEN** the call fails with Unavailable and nothing it changed is stored
