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

### Requirement: A failure is never recorded as a success
A step whose action failed SHALL fail; it SHALL NOT end as successful with the failure only logged or returned as a value. A step SHALL have at most one effect outside the product database, apart from reads, and a step that writes the product database SHALL make no such effect. Issuing a verification code or a link that the email of the same step carries, and that is not recorded, is part of that send. A step that writes the product database SHALL be applied exactly once, also when it is run again. The one exception to the first sentence is a paid ticket sale search that a fan's tracking started (TicketSale.DiscoverOnTracking): when it fails for good, its run SHALL end with the failure as its result, because the daily run searches the same series again.

#### Scenario: A send fails for good
- **WHEN** the email provider refuses a send
- **THEN** the workflow ends with that failure and is reported for an admin

#### Scenario: Code carried by the step's email
- **WHEN** a step issues a verification code and sends the email that carries it
- **THEN** that counts as one effect, and the code is in no record of the step

#### Scenario: Code that would be recorded
- **WHEN** a code or a link has to be kept for a later step
- **THEN** it is not issued as part of another step's send

#### Scenario: Worker killed after a database write
- **WHEN** the worker is killed right after a step wrote the database, and starts again
- **THEN** the write is applied once and the step's result is the one of the first run
