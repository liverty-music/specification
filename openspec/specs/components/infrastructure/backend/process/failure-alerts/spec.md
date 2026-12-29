# components/infrastructure/backend/process/failure-alerts Specification

## Purpose

When an admin is told that a backend process is failing in a way neither a request error nor an error log line shows.

## Requirements

### Requirement: An admin is alerted when a scheduled job is stopped at its time limit

An admin SHALL be alerted in the alert chat when a run of a scheduled backend job is stopped because it reached its time limit, with the name of the run. The process treats this stop like any other and records no error, so without the alert nobody learns that the run did not finish.

#### Scenario: Scheduled job stopped at its time limit

- **WHEN** a run of a scheduled backend job is still working when its time limit passes, and is stopped
- **THEN** an admin is alerted with the name of the run

#### Scenario: Scheduled job ends within its time limit

- **WHEN** a run of a scheduled backend job finishes its work before its time limit passes
- **THEN** no admin is alerted of a time limit
