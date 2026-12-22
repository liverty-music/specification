# components/infrastructure/backend/process/database-credentials Specification

## Purpose
Keeps the credential of the database administrator away from every backend process, so that taking over one process gives no more than the database privileges of that process's own role.

## Requirements

### Requirement: No backend process can read the database administrator's credential

Every backend process that serves requests, receives announcements, runs workflows or runs as a scheduled job SHALL sign in to the database only as its own role. None of them SHALL have the database administrator's credential mounted, or be able to read it from the platform's secret store. The credential SHALL be available only to what changes the database's structure and grants its privileges.

#### Scenario: Process deployed

- **WHEN** the fan, organizer, reception or admin console API, an event consumer, the workflow worker or a scheduled job is deployed
- **THEN** the database administrator's credential is not mounted in it, and the identity it runs under is refused when it asks the secret store for the credential

#### Scenario: Database structure changed

- **WHEN** a database migration is applied
- **THEN** it signs in with the administrator's credential, which no backend process can read, and is applied
