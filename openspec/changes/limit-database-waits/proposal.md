## Why

Every backend process and Zitadel share one small PostgreSQL instance (`db-f1-micro`, 40 connections). Nothing in it ends a transaction that a stuck process left open, a statement whose process is gone, or a wait for a lock, so one stuck process can block purchases and take connections until somebody notices. The database audit of 2026-12-22 found this and four related gaps ([backend#1197](https://github.com/liverty-music/backend/issues/1197), [backend#1189](https://github.com/liverty-music/backend/issues/1189), [backend#1198](https://github.com/liverty-music/backend/issues/1198), [cloud-provisioning#1007](https://github.com/liverty-music/cloud-provisioning/issues/1007), [cloud-provisioning#1006](https://github.com/liverty-music/cloud-provisioning/issues/1006)). The product has no users yet, so the limits can be set before they matter.

## What Changes

- **Whoever holds a lock is limited, in every backend process.** The database ends a transaction in which the process has sent nothing for 60 seconds, and stops a statement within 10 seconds after the connection of its process closed.
- **Whoever waits for a lock is limited where a person waits.** A call of an API, or an event at the webhook server, waits at most 5 seconds for a lock and then fails with Unavailable. The workflow worker and the jobs get no such limit: their work is tried again or runs at night, and every holder is limited.
- **A migration waits at most 5 seconds for a lock**, through the connection settings of the migration tool, so no migration has to remember it. A migration that builds an index beside running calls waits without that limit, and fails when it leaves an index the database cannot use.
- **A call to the payment provider under a User's lock ends after 30 seconds.** Two such calls exist. The spec names only one, so it gains the other.
- **The music catalog import refuses a dump that would change more than 100,000 artists**, before it writes anything. The largest dump so far changed 13,631.
- **An admin is alerted of a deadlock** in the backend's database. None happened in the 30 days to 2026-12-30.
- **The database's log holds no stored values.** Since 2026-12-30 the entry of a slow statement has none (cloud-provisioning#1010). The entry of a refused change still does: a second account with the same email address writes that address into the log (found while planning).
- **The record of a failed workflow is kept until an admin resolves it** (owner's decision, 2026-12-30). This is today's rule, so no requirement changes. The runbook gains the time to resolve it in, 30 days, because the record can hold a fan's email address.

No screen or fan action changes, so no analytics event is needed.

## Capabilities

### New Capabilities

- `components/infrastructure/backend/process/database-waits`: how long a backend process or a migration may hold or wait for the database.
- `components/infrastructure/backend/process/database-logs`: what the database's own log may hold.

### Modified Capabilities

- `components/infrastructure/backend/process/database-decisions`: the second case in which the payment provider is asked under a User's lock, and the limit of 30 seconds for both.
- `components/infrastructure/backend/process/database-conflicts` (Purpose too): an admin is alerted of a deadlock.
- `components/entity/catalog-artist/sync`: Sync refuses more changes than the limit it is given.
- `components/usecase/catalog-artist/import`: Import gives Sync a limit of 100,000 changes.

`components/infrastructure/backend/process/durable-workflows` stays as it is ("Workflow records are kept for 30 days").

## Impact

- **backend**: the connection pool (`internal/infrastructure/database/rdb`), the wiring of the API servers (`internal/di`), the payment calls under a lock, the catalog import, the two `AtlasMigration` resources and `AGENTS.md`. One release.
- **cloud-provisioning**: one alert and one database flag, which need a prod `pulumi up` by the owner, and the runbook `workflow-needs-admin.md`.
- **Behaviour a fan could notice**: a call that waits more than 5 seconds for another call's lock now fails with Unavailable, where it waited up to 30 seconds before.
