# components/infrastructure/backend/process/failure-alerts Specification

## Purpose

How long a run of a scheduled backend job may take, which runs count as failed, and when an admin is told that a backend process is failing in a way neither a request error nor an error log line shows.

## Requirements

### Requirement: Every run of a scheduled job has a time limit

Every scheduled backend job SHALL have a time limit of at most 12 hours for each of its runs. A run that is still working when the time limit of its job passes SHALL be stopped. The time limit of the job that runs CatalogArtistUseCase.Import SHALL be 12 hours, because the time its download takes depends on the connection to the catalog's download site.

#### Scenario: Run that never finishes

- **WHEN** a run of a scheduled backend job hangs
- **THEN** it is stopped at the time limit of its job, at most 12 hours after it started

#### Scenario: Slow download of the music catalog

- **WHEN** a run of CatalogArtistUseCase.Import is still downloading a dump 5 hours after it started
- **THEN** it is not stopped, and goes on with the download

### Requirement: A run that does not finish its work is recorded as failed

A run of a scheduled backend job SHALL be recorded as failed whenever it ends before it finished its work: when it fails, when it gives up after consecutive failures, when it is asked to stop (at the time limit of its job, or because its machine is taken away), and when it is killed, for example for lack of memory. Only a run that finished its work SHALL be recorded as successful. A run that was asked to stop SHALL log that it was interrupted at WARNING, not at ERROR.

#### Scenario: Run that finishes its work

- **WHEN** a run of a scheduled backend job finishes its work
- **THEN** the run is recorded as successful

#### Scenario: Run that fails

- **WHEN** a run of a scheduled backend job cannot read its input and fails
- **THEN** the run is recorded as failed

#### Scenario: Run that gives up

- **WHEN** a run of a scheduled backend job stops after 3 consecutive failed artists
- **THEN** the run is recorded as failed

#### Scenario: Run asked to stop before it finished

- **WHEN** a run of a scheduled backend job is asked to stop after 20 of its 140 artists
- **THEN** the run is recorded as failed, and its log says at WARNING that it was interrupted

### Requirement: An admin is alerted of every failed run of a scheduled job

An admin SHALL be alerted in the alert chat whenever a run of a scheduled backend job is recorded as failed, whatever stopped it, with the name of the run. The alert SHALL NOT depend on what the run logged: a run that is killed logs nothing.

#### Scenario: Scheduled job stopped at its time limit

- **WHEN** a run of a scheduled backend job whose time limit is 4 hours is still working after 4 hours, and is stopped
- **THEN** an admin is alerted with the name of the run

#### Scenario: Scheduled job killed for lack of memory

- **WHEN** a run of a scheduled backend job is killed because its machine is short of memory, and logs no error
- **THEN** an admin is alerted with the name of the run

#### Scenario: Scheduled job ends within its time limit

- **WHEN** a run of a scheduled backend job whose time limit is 4 hours finishes its work after 3 hours
- **THEN** no admin is alerted of that run
