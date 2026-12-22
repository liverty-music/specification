# components/infrastructure/backend/process/database-maintenance Specification

## Purpose
Keeps the restarts that planned database maintenance needs away from the hours in which fans enter venues and buy tickets, and from the hours in which scheduled jobs start.

## Requirements

### Requirement: Planned maintenance starts on Sunday between 06:00 and 07:00 Japan time

Planned maintenance that makes the database unreachable for backend processes SHALL start only on a Sunday between 06:00 and 07:00 Japan time. No scheduled job SHALL start in that hour, except one that runs at least every 15 minutes and so makes up for a failed run at its next one.

#### Scenario: Maintenance due

- **WHEN** planned maintenance of the production database is due
- **THEN** it starts on a Sunday between 06:00 and 07:00 Japan time

#### Scenario: Job scheduled in the maintenance hour

- **WHEN** a scheduled job that runs less often than every 15 minutes is given a start time between 06:00 and 07:00 Japan time
- **THEN** the change is refused before it reaches production
