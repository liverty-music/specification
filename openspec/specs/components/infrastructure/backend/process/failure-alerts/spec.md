# components/infrastructure/backend/process/failure-alerts Specification

## Purpose

How long a run of a scheduled backend job may take, and when an admin is told that a backend process is failing in a way neither a request error nor an error log line shows.

## Requirements

### Requirement: Every run of a scheduled job has a time limit

Every scheduled backend job SHALL have a time limit of at most 4 hours for each of its runs. A run that is still working when the time limit of its job passes SHALL be stopped, because while it lasts the next run of the same job does not start.

#### Scenario: Run that never finishes

- **WHEN** a run of a scheduled backend job hangs
- **THEN** it is stopped at the time limit of its job, at most 4 hours after it started

### Requirement: An admin is alerted when a scheduled job is stopped at its time limit

An admin SHALL be alerted in the alert chat when a run of a scheduled backend job is stopped at its time limit, with the name of the run. The process treats this stop like any other and records no error, so without the alert nobody learns that the run did not finish.

#### Scenario: Scheduled job stopped at its time limit

- **WHEN** a run of a scheduled backend job whose time limit is 4 hours is still working after 4 hours, and is stopped
- **THEN** an admin is alerted with the name of the run

#### Scenario: Scheduled job ends within its time limit

- **WHEN** a run of a scheduled backend job whose time limit is 4 hours finishes its work after 3 hours
- **THEN** no admin is alerted of a time limit
