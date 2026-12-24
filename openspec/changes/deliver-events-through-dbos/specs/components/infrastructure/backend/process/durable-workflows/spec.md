## ADDED Requirements

### Requirement: Waiting for work costs the database little

The workflow worker SHALL look for new work in a queue more often than about once a second only when a person waits for the workflows of that queue. What the periodic report of what an admin must look at reads SHALL NOT grow with the number of workflows that have ended successfully.

#### Scenario: No announcement waits
- **WHEN** no announcement waits for its delivery
- **THEN** the workflow worker reads the queue of the announcements, and the queue of the receivers that start a workflow or write the database, about once a second each

#### Scenario: Report beside 30 days of ended workflows
- **WHEN** the periodic report looks for deliveries that have not started, beside the records of 30 days of ended workflows
- **THEN** it reads the workflows that have not ended, and no more of the ended ones than the last that each queue started

## MODIFIED Requirements

### Requirement: Only the workflow worker runs workflows

The workflow worker SHALL be the only backend process that runs workflows, their queues and their schedules, and at most one workflow worker SHALL run at a time, also while it is redeployed. API servers and jobs SHALL only start workflows, send them signals and wait for their results.

#### Scenario: Worker redeployed
- **WHEN** the workflow worker is redeployed while a workflow is waiting between two steps
- **THEN** the old worker stops before the new one starts, and the new one continues the workflow

#### Scenario: API server restarts
- **WHEN** an API server that started a workflow restarts while the workflow runs
- **THEN** the workflow keeps running in the workflow worker
