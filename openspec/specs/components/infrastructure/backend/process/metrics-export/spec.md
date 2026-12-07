# components/infrastructure/backend/process/metrics-export Specification

## Purpose
How the metrics of backend processes reach the monitoring service: each running process records its own values, so processes that run the same service at the same time, such as two API servers, do not overwrite or reject each other's points.

## Requirements

### Requirement: Each process records its metrics apart from the others

Every backend process SHALL export its metrics and traces with an identifier of the running instance that no other instance running the same service at the same time has. Two processes that report the same service name SHALL record two separate series of each metric, and a point of one SHALL NOT be rejected because of a point of the other.

#### Scenario: Two servers of one service

- **WHEN** two API server processes with the same service name each export the number of their active database connections
- **THEN** the monitoring service holds one series for each process
