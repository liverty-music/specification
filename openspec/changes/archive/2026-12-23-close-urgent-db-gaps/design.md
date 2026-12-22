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

The function that provisions the secrets (`provisionSecrets`, `src/gcp/components/secrets.ts`) is unit-tested: it grants External Secrets only. A check in `scripts/__tests__` reads the manifests and fails when an ExternalSecret other than those of the migrations and the Zitadel database setup names `postgres-admin-password`.

**Rejected:** moving only `postgres-admin-password` to `esoOnlySecrets`. It fixes the one secret and keeps the default that caused the problem.

### 3. The password is not replaced

The owner decided on 2026-12-22 to keep the current `postgres` password. Data Access audit logs are off, so a past read by the two service accounts cannot be excluded, but nothing points to one: no process has code that reads Secret Manager, and the database can be reached only from inside the VPC. After Decision 2 neither identity can read it.

Section 4 of `docs/runbooks/setup-prod-credentials.md` is corrected all the same, because it would leak the next password: it passes the value as a command argument, and its rotation runs `ALTER USER ... PASSWORD`, which can write the value to the database log. The value goes in through standard input (`pulumi env set --file -`), and one `pulumi up` sets it on the user and in Secret Manager.

### 4. Maintenance on Sunday at 06:00 Japan time

`maintenanceWindow` becomes `{ day: 6, hour: 21 }`, Saturday 21:00 UTC. The report to the owner said 04:00. Two jobs start at 04:00 (official site refresh, venue coordinates) and one at 05:00 (artist refresh), and a restart would fail them. Nothing but the 15-minute sales reminders starts between 06:00 and 07:00. 

The window is an exported constant, and two tests keep the requirement: one converts it to Japan time and expects Sunday 06:00, and one reads the CronJob manifests and fails when a job other than one that runs at least every 15 minutes starts in that hour.

### 5. Preview: no

Nothing here changes what a fan sees, and the workflow worker and the Pulumi program have no preview lane.

### 6. Approval before archive: not needed

The owner runs the production `pulumi up` after reading its preview, which is the approval that matters. Every step can be undone by a revert.

### 7. What the tests cover

The administrator's credential is checked twice: the Secret Manager grants the Pulumi program declares, and the ExternalSecrets that name it. A migration that signs in with it can be shown only in production.

@spec-manual components/infrastructure/backend/process/database-credentials "Database structure changed" -- after the production `pulumi up`, `atlas-db-credentials` is synced from Secret Manager and both AtlasMigrations are ready (task 2.5)

Scheduled workflows of the worker are not CronJobs and are left out of the maintenance check: one that a restart interrupts is resumed.

## Implementation notes

- 2026-12-22, task 1.1: with the default batch size the new test fails with `expected: 2, actual: 0` rows left, and only the first announcement is ever delivered. With one row at a time it passes.
- 2026-12-22, task 2.2: with the previous window the test fails with `Expected: "Sunday 06:00"`, `Received: "Sunday 13:00"`. The production preview shows 22 deletions, the maintenance window as an in-place update of `postgres-osaka`, five GitHub providers with a new short-lived token (in every preview) and the inputs of the component `kubernetes-cluster`.
- The rotation in the README had the same flaw as the runbook and now points to it.
- 2026-12-22: backend#1112 merged and shipped in v1.190.1; every Deployment and CronJob in production runs it. The outbox was empty right after the rollout (1,209 rows recorded, 1,209 deleted), but no announcement had been recorded since, so task 1.3 waits for the next one.
- 2026-12-22: cloud-provisioning#932 merged (c2c65e24). The production preview from `main` shows the same changes as in the pull request. The password rotation in the runbook covers production only, because dev is stopped.
- 2026-12-22: the dev `pulumi up` after cloud-provisioning#932 failed as the risk above expected: Cloud SQL rejects a settings change of a stopped instance. cloud-provisioning#934 (6bb2eaea) ignores the window while `workloadEnabled` is false; the restart applies it. The dev update after it succeeded, and production was not affected.
- 2026-12-22, task 2.4: the owner ran the production `pulumi up` at 05:26 UTC (22 deletions, 7 updates, succeeded). Right after it, each of the 24 secrets in Secret Manager names only `k8s-external-secrets`, except `zitadel-machine-key-for-pulumi-admin`, which Zitadel also writes; the maintenance window is day 6, hour 21; both AtlasMigrations are ready.
- 2026-12-22, task 2.5: at 06:32 UTC all 16 ExternalSecrets had synced after the update, and no Secret Manager permission error was logged. The only two backend errors ("Error dequeuing workflows from queue", 06:11:58, context canceled) come from the old `workflow-worker` Pod shutting down during the rollout of v1.191.0, which contains the fix of task 1.
- 2026-12-22, task 1.3: after the concert discovery of 09:00 UTC, 11 announcements had been recorded and removed since the rollout (1,209 to 1,220), the worker logged "Message acked by subscriber" 11 times for `events_outbox`, and the outbox was empty.
- 2026-12-22, `/opsx:verify`: no findings. None of the service accounts of the backend processes has a project-level role that reads secrets either.

## Risks / Trade-offs

- **[A process does read Secret Manager directly and loses access]** → The code and manifests show none. After the `pulumi up`, task 2.5 checks that every ExternalSecret is synced and that no backend process logs a permission error. Reverting restores the bindings.
- **[The password was read before]** → It cannot be excluded or shown. The owner accepted this (decision 3).
- **[Development]** → Merging runs `pulumi up` for dev, whose database is stopped. If changing the maintenance window of a stopped instance fails there, production is not affected; the error is recorded and dealt with in the same pull request.

## Migration Plan

1. backend: merge and release. It is independent of the rest.
2. cloud-provisioning: merge, which changes dev only.
3. The owner reads the production preview and runs `pulumi up` once.
4. The `cp` session checks the result.
