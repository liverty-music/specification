## Context

This document says how each limit of the proposal is set and why there. It first gives the state of production, then the decisions (D1 to D8), the risks and the order of the rollout.

Terms used throughout:

- **Holder** and **waiter**: the transaction that has a lock, and the one that waits for it.
- **API servers**: the fan, admin, organizer and reception APIs and the webhook server. All are wired by `InitializeApp` in backend `internal/di/provider.go`.
- **DBOS**: the library that runs the durable workflows. The workflow worker gives it the worker's own connection pool.

### State of production (read-only checks, 2026-12-29 and 2026-12-30)

| Fact | Source |
| --- | --- |
| `lock_timeout`, `idle_in_transaction_session_timeout`, `transaction_timeout` and `client_connection_check_interval` are 0, that is off, and no login of a process has a default of its own | `pg_settings`, `pg_db_role_setting` |
| An API call ends after 30 seconds and cancels its statement. The log has 13 such cancellations by `fan-api` in 30 days | request limit in the code; database log |
| A statement goes on after its client was killed. With `client_connection_check_interval = 2s` it was gone 6 seconds after the kill | a read-only `pg_sleep` through the proxy, 2026-12-30 |
| The longest statement in 14 days took 67.7 s (`listenbrainz-import`). The workflow worker's longest took 9.3 s, `fan-api`'s 2.8 s | slow statement log |
| The backend's processes waited for no lock longer than 1 second in 30 days; Zitadel did, up to 8.8 s, in its own database | `log_lock_waits` |
| 10 of the 16 migrations since 2026-12-27 set no `lock_timeout` | backend `k8s/atlas/base/migrations` |

## Goals / Non-Goals

**Goals:**

- One rule for each side: every holder is limited, and a waiter is limited where a person waits.
- One place for each limit, set with the code that needs it and tested on PostgreSQL.
- No list of exceptions for the jobs that run long statements by design.

**Non-Goals:**

- **Zitadel's connections.** Zitadel uses a database of its own on the same instance, so it holds no lock the backend waits for.
- **A person's session.** The change `withstand-launch-traffic-spike` covers it (30 seconds for each statement).
- **The bug that lets a process get stuck.** The limits only bound its effect.

## Decisions

### D1. The limits are parameters of the connection, set in the backend's pool

`poolConfigOf` (backend `internal/infrastructure/database/rdb/postgres.go`) configures the pool of every process. It sets, for every connection:

| Parameter | Value | Why this value |
| --- | --- | --- |
| `idle_in_transaction_session_timeout` | 60 s | Longer than the longest pause a transaction makes on purpose: a call to the payment provider (30 s, D4), and the comparison of two catalog dumps, where a whole write took 25 to 54 s. DBOS uses the same value for the pools it creates itself |
| `client_connection_check_interval` | 10 s | How often the server looks whether the client is still there while it runs a statement. 10 s keeps the number of checks small |

The API servers also pass a new pool option beside `WithConnectionWaitLimit`, which sets `lock_timeout` to 5 s. That is longer than the longest wait of the last 30 days and shorter than the 10 seconds after which the apps give up on a call.

When the pool has connected, the start-up log line `Database connection established successfully` names the three values as the server reports them (`current_setting`). This is the only way to see them in production, because a person's login cannot read another login's session.

Alternatives:

- **A default for each role** (the issue's proposal). The privileges are on group roles that cannot sign in, and PostgreSQL applies a role's defaults only to the role that signs in: a member of a group role with `lock_timeout = 5s` showed 0 (PostgreSQL 18, 2026-12-30). The defaults would have to be on the login users, which Pulumi creates, so the limits would live away from the code and its tests.
- **A database flag.** It would also apply to Zitadel. The PostgreSQL manual says of `lock_timeout` in `postgresql.conf` that it "is not recommended because it would affect all sessions", and Cloud SQL does not list `statement_timeout` or `transaction_timeout` as a flag.

### D2. The workflow worker and the jobs get no limit on waiting

DBOS records the result of a workflow through the worker's pool. It tries again after a lost connection, a deadlock and an idle-in-transaction timeout, but not after a `lock_timeout` (55P03) or a cancelled statement (57014), in v1.11.0 `internal/sysdb/dialect.go`, `IsRetryable`. A result that is not recorded leaves the workflow pending until the worker restarts. So such a limit would turn a short wait into a lost result.

Nothing is lost by leaving it out: every holder is limited by D1, and no person waits for a worker or a job directly.

### D3. No `statement_timeout`

The issue asked for one. Each case it would cover is already covered:

- An API call that takes too long cancels its statement after 30 seconds.
- A statement whose process is gone ends through D1.
- What remains is a statement whose process still waits for it. A job's may run for 67.7 s by design, so the jobs would need values of their own, and the worker's would fail as D2 describes.

`rdb/entry_create.go` keeps its 10 seconds for the creation of a LotteryEntry or ResaleEntry. They serve a rule of the draw (it starts only when no creation can still be under way), not the health of the database.

### D4. Calls to the payment provider under a User's lock

`FollowPlanUseCase.Subscribe` runs in an API call, so the 30 seconds of the call already end it. `UserUseCase.RunApplyEmailChange` runs in the worker without such a limit: Stripe's client waits 30 seconds for each try and tries 3 times, so the lock could be held for more than 90 seconds, and D1 would then end the transaction while Stripe may still apply the address. `setCustomerEmail` (backend `internal/usecase/user_email_change.go`) therefore gives the call a deadline of 30 seconds. The step then fails with DeadlineExceeded, and the workflow tries it again.

The living spec allowed only Subscribe, while the code and backend `AGENTS.md` name both. The delta of `database-decisions` corrects the spec.

### D5. An ended transaction is Unavailable

PostgreSQL reports the end of an idle transaction as 25P03. `pgErrorCodes` (backend `rdb/errors.go`) does not know it, so it would be an unknown error, and an unknown error ends a workflow for good. It is added as Unavailable. A lock wait that ran out (55P03) is mapped already.

### D6. Migrations get the limit from the connection of the migration tool

`spec.credentials.parameters` of both `AtlasMigration` resources (backend `k8s/atlas/base/atlas-migration.yaml` and `reference-data-migration.yaml`) gains `lock_timeout: 5s`. The Atlas Operator puts the parameters into the query of the connection URL (v0.8.0, `api/v1alpha1/target.go`), and `atlas migrate apply` with such a URL ran a migration whose session showed 5 s (2026-12-30). The Operator tries a failed migration again, up to 20 times by default (`backoffLimit`).

A migration in a transaction that needs longer sets `SET LOCAL lock_timeout` itself. Alternative: the rule and the CI check the issue proposes for every migration. They would check for a line that these migrations do not need any more.

**Migrations without a transaction** (`-- atlas:txmode none`) build and drop indexes with `CONCURRENTLY`, and the limit does harm there. Such a build waits for every open transaction on the table, but nothing queues behind it, so it can wait as long as it needs. A build that is cut leaves an index marked invalid: queries do not use it, and a unique one does not prove that the values already stored are unique. A test on PostgreSQL 18 with Atlas 1.3.0 (2026-12-30) showed what follows. The build failed after 5 s. The next try found the name taken, skipped `CREATE INDEX CONCURRENTLY IF NOT EXISTS`, dropped the old index and reported success, with only the invalid index left. `SET LOCAL` has no effect outside a transaction.

Such a file therefore has two fixed parts, and a test in `migrationtest` requires both in every file newer than this change:

- It starts with `SET lock_timeout = 0;`. The other statements of the file then wait without a limit too, as they do today. The SQL that DBOS prints mixes both kinds and has to stay as printed.
- It ends with a `DO` block that raises an exception when `pg_index` holds an index with `indisvalid = false`, and names it. This catches a build cut for any reason, also a closed connection: Atlas then went on by itself in a new connection, and only this block stopped it. The migration keeps failing until someone drops the index and builds it again. Production holds no invalid index today (429 indexes, 2026-12-30), so the check does not fail on an old one.

### D7. The import counts the changes before it writes

`CatalogArtistRepository.Sync` compares the dump with the copy in one transaction, under the lock that lets one Sync run at a time, and knows the three counts before the first write. It returns FailedPrecondition there. Import passes the limit, a constant beside the one of the existing check that refuses a dump that would shrink the copy.

The limit is about time. The writes of three dumps took 25 s (1,436 changes), 33 s (4,476) and 54 s (13,631), which gives about 21 s plus 2.4 ms for each change:

| Changes | Estimated time |
| --- | --- |
| 13,631, the most so far | 54 s (measured) |
| 100,000, the limit | 4 to 5 minutes |
| 3,085,165, every artist | more than 2 hours, in one transaction on the database all users share |

The issue feared that the write-ahead log of a full rewrite would fill the disk. It would not: Cloud SQL keeps the log for point-in-time recovery in Cloud Storage, and during the first import the log on the disk stayed under 0.7 GB.

**When a larger change is wanted** (a new market, a new rule for the search terms), the release that causes it raises the constant. The run before that fails, the alert on failed jobs says so, and the log has the counts. A setting in the environment was rejected: it would be one more value to keep for a case that comes with a release anyway.

### D8. Alert and log flag in cloud-provisioning

- **Deadlock alert.** `PlatformMonitoring` gains a policy on `cloudsql.googleapis.com/database/postgresql/deadlock_count` for the database `liverty-music`, above 0. The metric counts increments, so the helper `database(...)` takes the aligner as an argument (`ALIGN_DELTA` here, `ALIGN_MEAN` as before). There is no alert on long transactions, because D1 ends them.
- **Log flag.** `log_error_verbosity = terse`, in prod only, like `log_parameter_max_length` beside it. A test on PostgreSQL 18 (2026-12-30) wrote the address of a refused duplicate, and the whole row of a refused NULL, into the log with the default and neither with `terse`. The value of an invalid number still appears in the message itself. The backend sends numbers in binary form, so this needs text that the SQL converts.

`terse` also drops the lines that name both transactions of a deadlock. The statement of the one that was ended stays, and the traces of the same second show the other. Alternative: a filter in Cloud Logging that drops the lines `Key (...)` and `Failing row contains`. It keeps the deadlock's lines, but it is a list of known texts, and a text it misses is stored.

The runbook `docs/runbooks/workflow-needs-admin.md` says that a failed workflow is resolved within 30 days, and why: its record can hold a fan's email address, and nothing deletes it. The owner decided on 2026-12-30 against deleting it by age, because the record and the alert of an unfinished refund would disappear with it.

## Preview and approval

- **Preview:** none. The change is small, has no screen, and the tests run on a real PostgreSQL.
- **Approval before archive:** not needed. Every limit is a setting that one release or one `pulumi up` takes back.

## Risks / Trade-offs

- [A call that would have succeeded after 6 to 30 seconds of waiting now fails] → No backend wait passed 1 second in 30 days. The call stores nothing and can be made again.
- [The comparison in the import grows past 60 seconds, and D1 ends every run] → The largest whole write took 54 s with the comparison in it, and the alert on failed jobs reports it. The remedy is to move the comparison out of the transaction, not a longer limit.
- [A node disappears without closing its connections during a `COPY`] → Neither limit of D1 sees it: the server waits for data, not for a transaction. Only the import jobs use `COPY`, on tables that no other process writes, and the next run fails with an alert.
- [A migration without a transaction waits without a limit for a table lock] → Only its statements other than `CONCURRENTLY` can hold up calls, and this is how all migrations behave today. A schema change of our own tables belongs in a file with a transaction.
- [A migration on a busy table fails several times] → It is tried again. A release does not depend on the moment a migration runs, because the code of the release before it still serves.

## Migration Plan

1. backend: merge. The migration limit is live at once, because production follows `main`. The other limits come with the release.
2. backend: release, then read the start-up lines of each process.
3. cloud-provisioning: merge, then the owner runs the prod `pulumi up`. The flag does not restart the database.

The two repositories do not depend on each other. To take a limit back, release the previous version, or revert the commit and run `pulumi up`.
