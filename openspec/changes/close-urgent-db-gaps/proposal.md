## Why

An audit of the database found three problems that can do harm in production today. Each has a small fix that does not depend on the redesigns that follow it (one Confirm workflow, delivery through DBOS, one Event row per concert):

- **Announcements are lost.** When the delivery of an announcement keeps failing for 30 seconds, every announcement read together with it is deleted undelivered. Among them are the only triggers of issuing a won ticket and of refunding a resold one. A test that delivers the first of three announcements and then fails left none of the other two. Production's message broker was unreachable for about 3 minutes on 2026-12-11.
- **Two backend identities can read the database administrator's password.** The service accounts of the fan API and of the event consumer and jobs hold read access to it in Secret Manager. Whoever takes over one of these processes can bypass every per-role database privilege.
- **Database maintenance runs on Sunday at 13:00 Japan time.** The setting was meant as 04:00 but is read as UTC. Maintenance ran on Sunday 2026-12-13 from 13:04 to 13:10, an hour at which concerts open their doors.

## What Changes

- An announcement that cannot be delivered never removes another one: the forwarder reads and deletes one announcement at a time. This is a stopgap until delivery moves to DBOS and the outbox is removed.
- No workload service account can read any secret from Secret Manager. Only the External Secrets operator can, and it hands each process the secrets that process needs, as it does today.
- The `postgres` password is replaced, because two identities could read it and no log shows whether they did.
- Database maintenance starts on Sunday between 06:00 and 07:00 Japan time, when no scheduled job starts except the 15-minute sales reminders.

## Capabilities

### New Capabilities
- `components/infrastructure/backend/process/database-credentials`: a backend process reaches the database only as its own role, and none can read the database administrator's password.
- `components/infrastructure/backend/process/database-maintenance`: planned database maintenance starts only on Sunday between 06:00 and 07:00 Japan time, an hour in which no job that runs less often than every 15 minutes starts.

### Modified Capabilities
- `components/infrastructure/backend/process/event-delivery`: an announcement that cannot be delivered does not remove another announcement.

No screen or fan action changes, so no analytics event is needed.

## Impact

- **backend:** `internal/infrastructure/messaging/outbox.go` and its integration test. Ships with a normal release of the workflow worker.
- **cloud-provisioning:** the Pulumi program (`src/gcp/index.ts`, `src/gcp/components/kubernetes.ts`, `src/gcp/components/postgres.ts`) and the runbook `docs/runbooks/setup-prod-credentials.md`. Takes effect with the owner's production `pulumi up`.
- **Owner:** sets the new password in Pulumi ESC and runs the production `pulumi up`.
