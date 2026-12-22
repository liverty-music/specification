## Context

See proposal.md for why. Read at backend `02a4437e` and cloud-provisioning `0bd6a707`, and checked read-only in production on 2026-12-22.

- **Forwarder.** `NewForwarder` (`internal/infrastructure/messaging/outbox.go`) runs a watermill-sql subscriber with `PostgreSQLQueueSchema{}`, which reads up to 100 rows at a time. In watermill-sql v4.1.5, the newest version, `Subscriber.query` stops at the first row that is not acknowledged. If an earlier row was acknowledged, it then calls `AckMessageQuery` with **all** rows it read, and `DeleteOnAck` deletes them. A row counts as not acknowledged after `AckDeadline`, 30 seconds.
- **Secret access.** `KubernetesComponent` takes two lists. Each secret in `secrets` gives `roles/secretmanager.secretAccessor` to the `backend-app`, `fan-api` and External Secrets service accounts. Each in `esoOnlySecrets` gives it only to External Secrets. `postgres-admin-password` is in the first list with ten others.
- **Who reads Secret Manager.** Only External Secrets. The backend has no Secret Manager client in `go.mod`, and no manifest uses the Secret Manager CSI driver. The password is synced only into `atlas-operator/atlas-db-credentials` and `zitadel/postgres-admin-credentials`. Data Access audit logs are off, so past reads by the two service accounts can be neither shown nor excluded.
- **Maintenance.** `maintenanceWindow` is `{ day: 7, hour: 4 }`. The [Cloud SQL API](https://docs.cloud.google.com/sql/docs/postgres/admin-api/rest/v1/instances#MaintenanceWindow) reads the hour as UTC.

## Goals / Non-Goals

**Goals:** stop the three problems with the smallest correct change each.

**Non-Goals:**
- Replacing the outbox and the message broker with DBOS. That is a later change and removes the code Decision 1 touches.
- Narrowing database privileges per role. That is a later change.
- An announcement at the head of the outbox that can never be delivered still blocks the ones behind it. The existing 10-minute alert reports it, and the later change removes the queue.

## Decisions

### 1. The forwarder reads one row at a time

`outboxSchema()` returns `PostgreSQLQueueSchema{SubscribeBatchSize: 1}`. The rows read and the rows acknowledged are then always the same single row, so the library's defect cannot delete another one.

Measured with a throwaway test on a local PostgreSQL, with a publisher that takes 2 ms:

| Batch size | Rows left after the first of three is delivered and the second fails | Announcements per second |
|---|---|---|
| 100 (today) | 0 of 2 | 357 |
| 1 | 2 of 2 | 155 |

Production recorded 1,200 announcements in the 19 days before 2026-12-22, about 63 a day. The local server does not wait for the disk, so production is slower than 155 a second.

**Rejected:**
- Patching or forking watermill-sql: we would maintain a fork of a dependency the next change removes.
- An offsets adapter of our own that acknowledges only up to `LastRow`: it keeps the speed we do not need and adds code to remove later.

### 2. One list of secrets, readable by External Secrets only

`secrets` and `esoOnlySecrets` become one list, `secrets`, and each secret gets one accessor, External Secrets. The eleven `-backend-app-accessor` and eleven `-fan-api-accessor` bindings go away. Resource names stay the same, so Pulumi deletes those 22 bindings and changes no secret.

This also covers the other ten secrets, although only the password was the trigger. The processes receive the ones they need from External Secrets already, and a single list leaves no way to add a secret to the wrong one.

The function that decides who may read a secret is exported and unit-tested: it returns External Secrets only. A check in `scripts/__tests__` reads the manifests and fails when an ExternalSecret in the `backend` namespace names `postgres-admin-password`.

**Rejected:** moving only `postgres-admin-password` to `esoOnlySecrets`. It fixes the one secret and keeps the default that caused the problem.

### 3. The password is replaced by Pulumi, and only this one

The new value goes into ESC as `pulumiConfig.gcp.postgresAdminPassword`. The same `pulumi up` sets it on the `postgres` user and stores it in Secret Manager. External Secrets refreshes every hour, so both copies are refreshed at once by annotating the two ExternalSecrets with `force-sync`. Until then a migration would fail to sign in and be tried again, so no backend change with a migration is merged between the `pulumi up` and the refresh.

The value is read from standard input (`pulumi env set --file -`), so it never appears in the shell history or a process list. The runbook today passes it as an argument, and has a separate `ALTER USER ... PASSWORD` step that can write it to the database log. Both are replaced with this procedure.

The other ten secrets are not replaced. They are the ones the backend's processes are given to do their work, so read access through Secret Manager gave these identities little they do not have. The administrator's password is the only one that no backend process is meant to hold.

### 4. Maintenance on Sunday at 06:00 Japan time

`maintenanceWindow` becomes `{ day: 6, hour: 21 }`, Saturday 21:00 UTC. The report to the owner said 04:00. Two jobs start at 04:00 (official site refresh, venue coordinates) and one at 05:00 (artist refresh), and a restart would fail them. Nothing but the 15-minute sales reminders starts between 06:00 and 07:00. 

The window is an exported constant, and two tests keep the requirement: one converts it to Japan time and expects Sunday 06:00, and one reads the CronJob manifests and fails when a job other than one that runs at least every 15 minutes starts in that hour.

### 5. Preview: no

Nothing here changes what a fan sees, and the workflow worker and the Pulumi program have no preview lane.

### 6. Approval before archive: not needed

The owner runs the production `pulumi up` after reading its preview, which is the approval that matters. Every step can be undone: the batch size and the bindings by a revert, the password by setting another one.

## Risks / Trade-offs

- **[A process does read Secret Manager directly and loses access]** → The code and manifests show none. After the `pulumi up`, task 2.6 checks that every ExternalSecret is synced and that no backend process logs a permission error. Reverting restores the bindings.
- **[The password and its copies differ for a while]** → Only migrations and the Zitadel grant job use it. Task 2.5 refreshes the copies right after the `pulumi up`.
- **[Development]** → Merging runs `pulumi up` for dev, whose database is stopped. If changing the maintenance window of a stopped instance fails there, production is not affected; the error is recorded and dealt with in the same pull request.

## Migration Plan

1. backend: merge and release. It is independent of the rest.
2. cloud-provisioning: merge, which changes dev only.
3. The owner sets the new password in ESC, reads the production preview and runs `pulumi up` once.
4. The `cp` session refreshes the two ExternalSecrets and checks the result.
