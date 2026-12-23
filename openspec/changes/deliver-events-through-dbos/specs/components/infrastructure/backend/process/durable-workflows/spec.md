## MODIFIED Requirements

### Requirement: Only the workflow worker runs workflows

The workflow worker SHALL be the only backend process that runs workflows, their queues and their schedules, with one exception: the series image process SHALL run the workflows that process series images, and no other, because it decodes files that people upload. At most one workflow worker and one series image process SHALL run at a time, also while they are redeployed. API servers and jobs SHALL only start workflows, send them signals and wait for their results.

#### Scenario: Worker redeployed
- **WHEN** the workflow worker is redeployed while a workflow is waiting between two steps
- **THEN** the old worker stops before the new one starts, and the new one continues the workflow

#### Scenario: API server restarts
- **WHEN** an API server that started a workflow restarts while the workflow runs
- **THEN** the workflow keeps running in the workflow worker

#### Scenario: Two processes that run workflows
- **WHEN** a SeriesImage is attached to a Series and a fan follows an artist
- **THEN** the series image process runs only the processing of the image, and the workflow worker runs only the work that follows the follow

### Requirement: The workflow worker is ready only once it runs workflows

The workflow worker and the series image process SHALL each report ready only after it has connected to the database and started running its queues and schedules. Its liveness check SHALL report alive whenever the process can answer it, whether or not the database is reachable.

#### Scenario: Database unreachable at start
- **WHEN** the workflow worker starts while the database is unreachable for 3 minutes
- **THEN** it reports not ready, keeps trying, stays alive, and reports ready once it runs its queues and schedules
