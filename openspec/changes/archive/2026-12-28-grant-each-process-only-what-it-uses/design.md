## Context

See proposal.md, "Why". Terms used throughout:

- **Process**: one program deployed as an API server, the workflow worker or a CronJob. There are 14 that use PostgreSQL. `official-page-check` is a second CronJob of the program `concert-discovery` and shares its identity; the candidate of the fan API shares the identity of `fan-api`.
- **Database user**: the login Cloud SQL creates for a Google service account (`fan-api@liverty-music-prod.iam`).
- **Database role**: a role without login that holds privileges (`fan_api`). New in this change.

Facts the design rests on, checked on 2026-12-26 against backend `ca6db82c`, cloud-provisioning `0f1c8888`, the source of DBOS Transact Go v1.11.0 (the version in `go.mod`) and production (read-only):

| Fact | Evidence |
|---|---|
| `fan-api`, `admin-console-api`, `workflow-worker` and `backend-app` read 58 tables of schema `app` and write 57 | ACLs in production |
| Those four and `organizer-console-api` hold every privilege, `TRUNCATE` included, on all 15 tables of schema `dbos`, and default privileges give them the same on future tables | ACLs and default ACLs in production |
| Every service account, `zitadel` included, reads schema `musicbrainz` | ACLs in production |
| `reception-api` and `artist-hero-mirror` already hold only what they use | ACLs compared with the need worked out below |
| 9 CronJobs run as `backend-app`: 8 programs, one of them twice | `serviceAccountName` in the CronJob manifests |
| Grants name roles by pattern (`LIKE 'fan-api@%.iam'`), so a role created after the migration gets nothing and no error | migrations `20260817010000` and later |
| Every API process starts the servers of all four APIs and the webhook server | `cmd/api/main.go` `startServers` |
| Each API's probes, health checks and Services use only its own port | manifests under `k8s/namespaces/backend/base` |
| Outside the worker, the code only starts workflows and waits for results; nothing calls `Workflows.Send` or `Workflows.Cancel` | `internal/usecase` |
| A database role with only `EXECUTE` on a `SECURITY DEFINER` function can start a workflow | `app.record_announcements`, in production since `deliver-events-through-dbos` |
| Cloud SQL assigns custom database roles to service account users, on creation and later; the role has to exist first | [Cloud SQL docs](https://cloud.google.com/sql/docs/postgres/add-manage-iam-users); `databaseRoles` of `gcp.sql.User` in the installed `@pulumi/gcp` 10.6.0 |
| PUBLIC holds no privilege on any object in the database `zitadel` | ACLs in production |

**Experiment 1: can the need be worked out from the code?** A throwaway program followed the calls from the start of each process (Go SSA form), collected the SQL constants it reaches, and had PostgreSQL plan each statement. The plan lists for every table the privileges PostgreSQL will check, by column for `UPDATE`. It takes about 5 seconds for the 14 processes. For `reception-api` the result equals the grants in production, which were written by hand. What it could not resolve: the table names of `COPY` in `musicbrainz-import` and the `DELETE` statements the same job reads from a list. Number of tables each process needs:

| Process | Reads or writes | Of these, writes or locks |
|---|---|---|
| `workflow-worker` | 54, and schema `dbos` | 36 |
| `fan-api` | 47 | 20 |
| `admin-console-api` | 45 | 27 |
| `organizer-console-api` | 26 | 14 |
| `sales-phase-discovery` | 14 | 5 |
| `sales-reminders` | 9 | 0 |
| `artist-refresh`, `official-site-refresh` | 8 each | 2 each |
| `reception-api` | 7 | 4 |
| `concert-discovery` | 6 | 1 |
| `artist-image-sync` | 3 | 1 |
| `artist-hero-mirror`, `venue-coordinates-refresh` | 1 each | 1 each |
| `musicbrainz-import` | 7, completed by hand | 7 |

**Experiment 2: starting a workflow through a function.** On the local PostgreSQL, with this repository's worker and roles that hold only `EXECUTE`: the allowed role starts a workflow and reads its result; a second start of the same id runs nothing; the other role is refused with SQLSTATE 42501 for the function, for the shared helper and for schema `dbos`, and gets no row for the result. The trace continues when the function writes it to `workflow_status.attributes`. The error code survives when `runFailure` offers DBOS its portable form (decision 4).

## Goals / Non-Goals

**Goals**

- The grants in PostgreSQL are the only list of who may do what. No second list in Go, no allow-list table, no role check written by hand.
- What a process holds is derived from its code and cannot drift from it.

**Non-Goals**

- Limiting `SELECT` by column, or rows by owner (row-level security). A process that serves all fans reads all fans.
- Limiting which announcements a process may record. `app.record_announcements` fixes the workflow; its subject is the caller's.
- Revoking `CONNECT` from PUBLIC. After this change a foreign user finds no object it may use in either database.
- The role of the owner's personal login (`app_writer` and read access), which stays as it is.

## Decisions

### 1. Migrations define a role for each process; Pulumi says who has it

A migration creates 14 roles named after the processes (`fan_api`, `venue_coordinates_refresh`, ...), without login, and grants the privileges to them. Pulumi creates the database users and assigns each its role with `databaseRoles`.

So a grant is one plain statement, `GRANT SELECT, INSERT ON app.orders TO fan_api`, which works the same in production, CI and on a laptop. A new process needs its role in a migration first, and Pulumi fails when the role does not exist, instead of leaving a user without privileges.

The price is an environment that starts again after the roles were added, as the stopped dev environment would: its users are created by the same `pulumi up` that creates the cluster in which Atlas adds the roles. That run fails for the users, and a second one after the migrations succeeds. The runbook for the restart gets this step.

Alternatives:

- **Keep granting to the database users by name pattern.** A user created after the migration silently gets nothing, and each grant needs a loop.
- **Assign the roles in a migration as well**, as `app_writer` is for the owner. It keeps the pattern, and with it the silent miss.

Not verified: whether Cloud SQL, when it replaces the roles of an existing user, keeps the membership in `cloudsqliamserviceaccount`, which that user has today. Losing it could break the login. The provider sends `revokeExistingRoles: true` on such an update. So the first `pulumi up` changes only one existing user, `artist-hero-mirror` (one run a day), beside the new users, and the others follow after it is checked.

### 2. The rule for a grant

| Use in the code | Grant |
|---|---|
| reads a table | `SELECT` on the table |
| inserts, deletes | `INSERT`, `DELETE` on the table |
| updates | `UPDATE` on the columns it sets |
| only locks rows (`FOR UPDATE`, `FOR SHARE`) | `UPDATE` on the key column, the least PostgreSQL accepts |
| calls a function | `EXECUTE` on it |

No default privileges for any process, and nothing for PUBLIC in the schemas `app`, `dbos` and `musicbrainz`, functions included.

One exception: the SQL on schema `dbos` belongs to a library. `workflow_worker` gets `SELECT`, `INSERT`, `UPDATE` and `DELETE` on all its tables, and the test checks that no other process has any. The admin subcommands of the worker (`workflow list`, `resume`, `fork`, `delete`) need no more.

### 3. A process starts a workflow through a function of that workflow

For each workflow that is started outside the worker, a migration creates `app.start_<workflow>` (`app.start_refund_order`). It is `SECURITY DEFINER` with a fixed `search_path`, fixes the workflow's name, its application and its version, and calls the documented `dbos.enqueue_workflow`. The id, the input, the queue, the deadline, the delay, the priority, the partition key and the trace are arguments. The functions share one helper that no process may execute. Only the processes that wait for results, `fan-api` and `admin-console-api`, may execute `app.read_workflow_result(id)`; the database refuses every other process, whatever the id. For those two it returns the state, output and error of a workflow only when the caller may execute its start function.

| Process | Workflows it starts |
|---|---|
| `fan-api` | `change-follow-plan`, `confirm-lottery-entry`, `confirm-resale-entry`, `delete-user`, `issue`, `record-passkey-change`, `reissue-email-verification`, `respond-dispute`, `send-passkey-recovery-link`, `settle-dispute`, `sync-follow-plan` |
| `admin-console-api` | `delete-user`, `deliver-notification`, `refund-order` |
| `organizer-console-api` | `send-sign-in-links` |
| `concert-discovery` | `search-concerts` |
| `sales-reminders` | `deliver-reminder` |
| `reception-api`, the other jobs | none |

The implementation confirms this list with the test of decision 6.

Outside the worker, `usecase.Workflows` gets an implementation on these functions, and the DBOS client goes. That also frees the connection each client holds for `LISTEN`, three in total. `Send` and `Cancel` have no caller and are removed from the interface.

Alternatives:

- **One function with a table of who may start what.** A second list of rights beside the grants, checked by code of our own.
- **Row-level security on the DBOS tables.** Policies on tables a library owns and changes; the client's insert also needs `SELECT` and `UPDATE`, and the inputs lie in a second table.
- **Taking only `DELETE` and `TRUNCATE` away.** The process could still start any workflow, which is the danger.

### 4. A failure keeps its code in both formats of DBOS

`dbos.enqueue_workflow` records a run in the portable JSON format, in which DBOS keeps only the message of an error it does not know. `runFailure` therefore implements `As(**dbos.PortableWorkflowError)` and passes its code and message in that form. Reading turns them back into the same `apperr` error, also when a resumed run reads a recorded step.

Runs started by the worker, and those from before this change, are in the Go format. The reader of results handles both, because an API can wait for a run of either kind: a repeated refund request finds the run of the first one.

### 5. Each API process starts one server

`API_WORKLOAD` already names the API of the process. `startServers` starts the server of that API, and the webhook server only for `fan`. On a laptop, where it is empty, all of them start as today. Without this, the need of every API process would be the sum of all four.

### 6. The test compares need and grant in both directions

Experiment 1 becomes a test of the backend repository. For each process it collects the statements the process can reach, reads the needed privileges from PostgreSQL's plan on a freshly migrated database, and compares them with the privileges of its role. It fails for

- a missing privilege, printing the `GRANT` to add and the function that needs it;
- a surplus privilege, printing the `REVOKE`;
- a statement whose text it cannot work out. The few that exist today (`COPY` targets, statements read from a list, a status update built from parts) are rewritten so that it can;
- any privilege for PUBLIC, any default privilege for a process, any privilege granted directly to a service account's user, and any process other than `workflow_worker` on schema `dbos`. These exist today, so this check lands with the revocation (migration plan, step 7). Until then the test compares only the new roles.

Its own cases, on small example programs: code that uses a table without the privilege fails and names the process, the table and the privilege; code that stops using a table fails and names the surplus; a statement whose text cannot be worked out fails and names the statement.

**Functions.** The plan's privileges cover tables, not functions. The test therefore also takes the functions of schema `app` that a plan calls, and needs `EXECUTE` on each. A workflow is started through one method, `Workflows.Start(ctx, workflow, ...)`, so its SQL does not tell which function a process needs. The test reads the name at each reachable call instead, which has to be a constant, and needs `EXECUTE` on the `app.start_` function of that name. The one call that takes its name from a field (`entryConfirmation.start`) is changed. The throwaway program worked out the table of decision 3 this way, except for that call.

**One list for the time between migration and release.** A migration runs on merge, before the images change. A privilege that only the running release still uses therefore stays until the next release. Such privileges are listed in the test with the reason; an entry that is no longer surplus fails the test, so the list empties itself.

The analysis can count code a process reaches only in theory. That grants slightly more than needed, never less. If a call goes through reflection or an interface it does not follow, a needed privilege would be missed; the alert of decision 7 covers that.

Alternative: run the existing integration tests under each process's role. It finds a missing privilege only where a test covers the statement, and a surplus one never.

### 7. An alert for a refused statement

The test cannot see production: which role a user has is set by Pulumi. PostgreSQL logs every refusal (`permission denied for ...`) with the user name in Cloud Logging. A log-based alert on these entries, for users that end in `.iam`, tells an admin within 10 minutes. It is the check on the revocation, and later the sign that a process tries something outside its work.

### 8. One identity for each job

Each of the 8 programs that run as `backend-app` gets a service account, a Kubernetes service account and a database user of the same name. Google Cloud roles are given by use too: only the jobs that call Vertex AI get `aiplatform.user`. `backend-app` goes last.

### Preview

No. The preview hostname shows the fan app, and nothing in it changes. It has no jobs, no worker and no other API, which is where a mistake would show. CI (decision 6), the Stripe Sandbox E2E and the checks of the migration plan cover the change.

### Approval before archive

Yes. The change alters authorization in the production database for every process.

## Risks / Trade-offs

- [A privilege is missing and a process fails after the revocation] → the test before the merge, the alert after it, and a run of each job by hand. The repair is one `GRANT` migration, applied on merge in minutes. The product has no users yet.
- [Replacing the roles of an existing user breaks its login] → one daily job goes first (decision 1). The repair is to assign the role with `GRANT` in a migration.
- [An `app.start_` function is `SECURITY DEFINER`] → fixed `search_path`, qualified names, no dynamic SQL, `EXECUTE` revoked from PUBLIC, checked by the test.
- [An upgrade of DBOS changes `enqueue_workflow` or the attributes column] → the workflow tests run the functions against the migrated schema of the module's version.
- [Every new use of a table needs a grant in a migration] → that is the purpose. The test prints the statement to paste.

## Migration Plan

Old and new privileges exist side by side until every process runs on its new role. Until step 7 every step can be undone by going back to the previous image or manifest, in reverse order: once the jobs have switched (step 5), their manifests go back to `backend-app` before the backend image goes back, because the previous image uses schema `dbos`, on which the new users hold nothing.

1. backend: the migration creates the roles and their grants. Nobody has the roles yet, so nothing changes. The test lands with it. No release yet.
2. cloud-provisioning, owner's `pulumi up`: the 8 new identities with their roles, `artist_hero_mirror` for its existing user, and the alert. Check the memberships and the next login of `artist-hero-mirror`.
3. cloud-provisioning, owner's `pulumi up`: the roles for the users of the four APIs and the worker. `backend-app` gets the roles `concert_discovery` and `sales_reminders`: those two jobs start workflows and run as `backend-app` until step 5, so after the release of step 4 they need `EXECUTE` through it. The assignment goes with the user in step 8.
4. backend: the functions `app.start_<workflow>` with their `EXECUTE`, the code that starts workflows through them, and one server for each API process; then the release. The code is merged only after step 3, because any release that holds it needs the roles assigned.
5. cloud-provisioning: the CronJobs switch to their own identities. Run each job once by hand.
6. Check in production that every user has its role and that nobody signs in as `backend-app` any more.
7. backend: a migration revokes every privilege granted directly to a service account's user in the three schemas, the default privileges and what PUBLIC holds. Run each job again and use each API. Rollback: a migration that grants what is missing.
8. cloud-provisioning, owner's `pulumi up`: remove `backend-app`.

## Implementation Findings

### Backend group 1 (2026-12-26)

- The test is `internal/testutil/dbprivilege`. It already compares `EXECUTE` on functions, which tasks 3.1 planned to add: without it, task 1.3 could not be verified. Task 3.1 still adds the workflow names at each start.
- A lock chosen by a value at run time cannot be attributed to a process: `usecase.Transactor.Run(ctx, lock, fn)` gave every process that locks anything all five locks, `official-site-refresh` the User lock among them. The interface now has one method for each record (`LockSeries`, `LockUser`, `LockOrganizer`, `LockArtist`, `LockConcertCandidate`).
- The worked-out need of `reception-api` and `artist-hero-mirror` equals the grants written by hand for their users.
- The test's two files are built without the race detector, which made them several times slower; `make test-integration` runs them in a second command.
- Until task 5.1, a change that adds a database use grants it to the process role and also to the process's IAM user, which the running release still signs in with (backend `db-migration-workflow` skill).
- Group 1 shipped in liverty-music/backend#1142; migration `20261226094609` applied in production on 2026-12-26. Read-only check: the 14 roles exist, cannot log in and have no members; the direct table privileges of the existing users are those recorded in "Context". No ACL snapshot was taken before the merge; the migration grants only to the new roles.

### cloud-provisioning group 2 (2026-12-26)

- No job calls Vertex AI: `concert-discovery` only starts workflows, and `sales-phase-discovery` calls the Gemini API with an API key. So none of the 8 new service accounts gets `aiplatform.user`. Each gets `cloudsql.client` and `cloudsql.instanceUser`; `venue-coordinates-refresh` also `serviceusage.serviceUsageConsumer`, because it names the project for the Places API quota. Images are pulled by the node service account, logs come from stdout and telemetry goes over OTLP, so no further role is needed.
- The alert is `alert-cloudsql-permission-denied` (**Cloud SQL Statement Refused**). Its filter was run against production logs with another user domain and matches real refusals. No `.iam` user was refused in the 30 days before it.
- Shipped in liverty-music/cloud-provisioning#960. The production preview showed 42 to create and 7 to update (`databaseRoles` of `artist-hero-mirror`, the component inputs and the tokens of the five GitHub providers), nothing replaced or deleted.
- The production `pulumi up` (deployment 838) created 42 and updated 7, as previewed. Read in `pg_auth_members` afterwards: the 9 users hold the role of their own name, inherited, and are still members of `cloudsqliamserviceaccount`. So Cloud SQL keeps that membership when it replaces the roles of an existing user, which decision 1 had left unverified. `artist-hero-mirror`, started by hand, signed in and completed.
- Task 2.4 shipped in liverty-music/cloud-provisioning#961. Its production preview showed 12 to update and nothing created, replaced or deleted: `databaseRoles` of the six users, the description of the `organizer-console-api` service account (it still called the API read-only) and the tokens of the five GitHub providers.
- The second production `pulumi up` (deployment 840) updated 12, as previewed. Read in `pg_auth_members` afterwards: the 6 users hold their roles, inherited (`backend-app` both of its two), and are still members of `cloudsqliamserviceaccount`. In the connection log up to 17:03 UTC each of the 6 opened new connections after the update, with no entry of WARNING or worse for any `.iam` user and no ERROR log in the `backend` namespace.

### Backend group 3 (2026-12-27)

- There are 17 `app.start_<workflow>` functions, one more than the table of decision 3: `admin-console-api` starts `delete-organizer`, which a sibling change added (liverty-music/backend#1145).
- Only `fan-api` and `admin-console-api` read a result, so only they may execute `app.read_workflow_result`. `organizer-console-api`, `concert_discovery` and `sales_reminders` are refused the function itself, for an id that exists and one that does not alike. The function returns no row to a role that may not execute the start function of that workflow.
- The functions take the queue, the timeout, the delay, the priority, the partition key and the trace attributes as arguments, so a start records what the DBOS client recorded.
- A failure in DBOS's portable format carries its apperr code under the name `apperr`.
- The DBOS client retried a statement that PostgreSQL ends on its side. A direct call does not, so those errors are now Unavailable instead of Internal, as `rdb` maps them.
- `StartsWorkflows` and the no-op `Workflows` are gone: the grants alone say who may start a workflow. No privilege of the processes is left waiting for a later task.
- Shipped in liverty-music/backend#1148, release v1.198.0; migration `20261227090000` applied in production. Checked in production on 2026-12-27: the four APIs and the worker rolled out and each API answers `SERVING` on its hostname; `sales-reminders` and `concert-discovery`, started by hand as `backend-app`, completed, and the latter's `search-concerts` runs carry a `traceparent`; `send-passkey-recovery-link`, started by `fan-api` for the owner's test account, ended `SUCCESS` with its `traceparent`; the Stripe Sandbox E2E passed (run 52042066012); no refused statement and no ERROR log after the rollout.

### cloud-provisioning group 4 (2026-12-27)

- Shipped in liverty-music/cloud-provisioning#964, synced to production at 05:03:33 UTC. In the dev and prod renderings each CronJob names its own service account and database user; the only `backend-app` left is the Zitadel machine key.
- Without the `LISTEN` connection a pool's ceiling is all a process holds, so the ceilings went down: `fan-api` 3 to 2 (candidate 2 to 1), `admin-console-api`, `concert-discovery` and `sales-reminders` 2 to 1. Always-on processes hold at most 15, the worst overlap of jobs is 20 and a release peaks at 30 of the 37 usable connections.
- Each of the 9 CronJobs was started once by hand and completed, and the Cloud SQL connection log shows each one signing in as its own user. No statement was refused.
- `musicbrainz-import` found that the copy already holds the newest dump, so its run did not write to `musicbrainz`. Task 5.2 cannot verify the write path by starting it: the first run that imports a new dump after the revoke does, and a refusal raises the alert.
- The last login as `backend-app` was at 05:00:02 UTC, the scheduled `sales-reminders` run before the sync. None followed, including after the 05:15 run.

### Backend group 5 (2026-12-27)

- Shipped in liverty-music/backend#1157, merged at 06:32 UTC; migration `20261227120000` applied in production. No release was needed: the processes ran v1.199.0 and the migration only takes privileges away.
- Before the revoke, `PUBLIC` also held `EXECUTE` on the functions of the `btree_gist` and `pg_trgm` extensions. It is revoked with the rest; indexes and exclusion constraints use an extension's support functions without the privilege, which a test covers. In production `postgres` owns these functions, so the revoke applies.
- The check for `PUBLIC` and default privileges is in `internal/testutil/dbprivilege`; direct grants to service accounts' users are checked by the migration grants test, which applies every migration with the users present.
- Production privileges, before and after, were read from the catalogs. After the migration no service account's user and not `PUBLIC` holds anything in the three schemas, the grants of the process roles equal those of a locally migrated database line for line, and the people's users and `app_writer` still hold theirs.
- Each of the 10 CronJobs completed when started by hand. The first run of `official-page-check` was stopped by a node scale-down; the second completed. No refused statement and no ERROR log of the backend followed the merge. `musicbrainz-import` had no new dump, so its write path is not exercised yet.
- Screens opened after the revoke: the fan app read the timetable and settings and changed the language and back; the admin console listed the approved concerts. No write was made from the admin console, which has no screen that saves without changing published data, and the organizer console and reception apps were not opened: production has no Organizer to sign in as. The owner accepted this as enough for task 5.2 on 2026-12-27.
- Task 5.3: an `UPDATE` of `app.venues` as `venue-coordinates-refresh`, from a one-off Pod, was refused at 07:18:15 UTC. **Cloud SQL Statement Refused** opened 61 seconds later with the user and the table, to the Slack and Google Chat channels of the backend alerts.

@spec-manual components/infrastructure/backend/process/database-privileges "Statement refused in production" -- a refused statement run in production under a job's identity, and the alert it opens (task 5.3).

### cloud-provisioning group 6 (2026-12-27)

- Task 6.1 shipped in liverty-music/cloud-provisioning#968. The production preview of the merged `main` shows 11 deletions, all of `backend-app` (the service account, its two Artifact Registry, six project and one Workload Identity bindings, and the Cloud SQL user), and 8 updates: the description of the `fan-api` service account, the text of **Cloud SQL Connection Slots Exhausted**, the component inputs and the tokens of the five GitHub providers.
- Before the deletion, `pg_shdepend` held no row for `backend-app` in any database, so PostgreSQL has nothing to refuse the drop for. Its memberships were `concert_discovery`, `sales_reminders` and `cloudsqliamserviceaccount`.
- `GATEWAY_OPERATIONS.md` told a rollback to use an ArgoCD application and a Deployment that do not exist; it now points to the image pin runbook.
- The owner's `pulumi up` (deployment 846, finished 2026-12-27 07:37:46 UTC) deleted 11 and updated 8, as previewed. Afterwards neither the database user `backend-app` nor its service account existed, every Pod was Ready, and up to 23:54 UTC the database log held no `ERROR` or `FATAL`.
- One binding outside Pulumi remains in the production project: `roles/cloudsql.client` for the deleted service account, added with `gcloud` on 2026-05-14. It grants nothing, as its member is marked deleted.

