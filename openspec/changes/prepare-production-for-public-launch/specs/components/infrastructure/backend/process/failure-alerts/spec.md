# Spec Delta

## Purpose

When an admin is told that a backend process is failing in a way no request error shows: a restart loop, a kill for memory, or a workload running short of its instances.

## ADDED Requirements

### Requirement: An admin is alerted when a backend process cannot stay up

An admin SHALL be alerted in the alert chat when a backend process restarts repeatedly, when one is killed for exceeding its memory limit, and when a backend workload has fewer ready instances than it asks for.

#### Scenario: Restart loop

- **WHEN** a backend process restarts more than 3 times within 30 minutes
- **THEN** an admin is alerted with the workload's name

#### Scenario: Killed for memory

- **WHEN** a backend process is killed because it exceeded its memory limit
- **THEN** an admin is alerted with the workload's name within 5 minutes, even if the process started again

#### Scenario: Short of instances

- **WHEN** a backend workload that runs continuously has fewer ready instances than it asks for during 10 minutes
- **THEN** an admin is alerted with the workload's name
