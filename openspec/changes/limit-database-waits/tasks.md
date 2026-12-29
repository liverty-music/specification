# Tasks

## 1. backend: limits of the connections (components/infrastructure/backend/process/database-waits)

- [ ] 1.1 Set `idle_in_transaction_session_timeout` and `client_connection_check_interval` in `poolConfigOf`, and map 25P03 to Unavailable in `pgErrorCodes` (design.md D1, D5). Cover on PostgreSQL, with shorter values, `@spec` "Process stuck in the middle of a change", "Process goes on after the limit" and "Process killed during a statement" (close the socket without a cancel request). Verify each fails without its setting or mapping and passes with it, and that a test reads the production values from a pool of `poolConfigOf`
- [ ] 1.2 Add the pool option that sets `lock_timeout` to 5 s and pass it in `InitializeApp` only (D1, D2). Cover `@spec` "Record locked for longer than the limit", "Lock released in time" and "Workflow step waits for a lock". Verify the first fails without the option, and that a test shows the pool of the workflow worker and of a job without it
- [ ] 1.3 Name the three values the server reports in the log line `Database connection established successfully`. Verify with a test that they come from `current_setting`, not from the configuration
- [ ] 1.4 State in `AGENTS.md` which limits a connection has, why the worker and the jobs have no `lock_timeout`, and that no repository sets one of its own. Verify the section on the calls to Stripe under a lock names the 30 seconds of task 2.1

## 2. backend: payment provider under a lock (components/infrastructure/backend/process/database-decisions)

- [ ] 2.1 Give the call in `setCustomerEmail` a deadline of 30 seconds (D4). Cover `@spec` "Payment provider does not answer about an email address" with `testing/synctest`: the lock is released after 30 seconds and the step is tried again. Verify it fails without the deadline
- [ ] 2.2 Check that a test carries `@spec` for "Payment provider slow during a tier change", which this change's delta repeats, and add it when none does

## 3. backend: limit of the catalog import (components/entity/catalog-artist/sync, components/usecase/catalog-artist/import)

- [ ] 3.1 Give `CatalogArtistRepository.Sync` the limit, compare outside the transaction and refuse before the first write (D7). Cover on PostgreSQL, with a small limit, `@spec` "More changes than the limit" (added, changed and removed artists all count), "As many changes as the limit" and "First import above the limit". Verify the first fails without the check
- [ ] 3.2 Pass 100,000 from Import. Cover `@spec` "Dump that changes most artists": the error is returned unchanged and logged at ERROR with the counts and the limit

## 4. backend: limit of the migrations (components/infrastructure/backend/process/database-waits)

- [ ] 4.1 Add `lock_timeout: 5s` to the connection parameters of both `AtlasMigration` resources and to the local URL in `atlas.hcl` (D6). Cover `@spec` "Table in use during a migration" in `migrationtest`: it takes the parameters from the manifest, keeps `venues` locked, applies `20261228064749_add_venue_other_listed_venue_names.sql`, and sees the migration fail and a waiting read go on. Verify it does not end without the parameter
- [ ] 4.2 Add a test in `migrationtest` that requires `SET lock_timeout = 0;` at the start and the check for invalid indexes at the end of every `-- atlas:txmode none` file newer than this change (D6). Cover on PostgreSQL, with the parameters of the manifest and a migration written in that form, `@spec` "Index built while a change is open" and "Index build that was interrupted". Verify that without the first part the build fails after 5 seconds, and that without the second the repeated migration reports success with an invalid index
- [ ] 4.3 State in the `db-migration-workflow` skill that the connection limits the wait for a lock, when a migration sets `SET LOCAL lock_timeout` itself, the two parts of a file without a transaction, and how to repair an invalid index. Name the two parts in the paragraph of `AGENTS.md` on upgrading DBOS

## 5. backend: release

- [ ] 5.1 Merge, with `Closes` for backend#1197 and backend#1189. Verify that both `AtlasMigration` resources are Ready in production with the new parameter
- [ ] 5.2 Release. Verify in the production log that the start-up line of each API server names 60 s, 5 s and 5 s, that the ones of the workflow worker and of the next job name 60 s, 5 s and 0, and that no entry at ERROR names 55P03 or 25P03 in the first hour
- [ ] 5.3 Verify that the `musicbrainz-import` run that applies the next dump succeeds, or, when none is published within a day, that a run of the released job ends without an error

## 6. cloud-provisioning: alert, log flag and runbook (components/infrastructure/backend/process/database-conflicts, database-logs)

- [ ] 6.1 Add the deadlock alert, with the aligner as an argument of the helper `database(...)` (D8). Cover `@spec` "Deadlock between two changes": the policy filters `deadlock_count` of the database `liverty-music`, uses `ALIGN_DELTA`, opens above 0 and posts to the alert chat. Verify that the inputs of the other database alerts are unchanged
- [ ] 6.2 Set `log_error_verbosity` to `terse` in prod (D8). Cover `@spec` "Slow statement" and "Change refused as a duplicate" in `postgres.test.ts` through the two flags
- [ ] 6.3 State in `docs/runbooks/workflow-needs-admin.md` that a failed workflow is resolved within 30 days, and why (D8)
- [ ] 6.4 Merge, with `Closes` for cloud-provisioning#1007, cloud-provisioning#1006 and backend#1198. Verify that the preview of the prod stack shows the alert and the flag, and no restart or replacement of the database
- [ ] 6.5 **Owner:** run the prod `pulumi up`. Verify read-only that production reports `log_error_verbosity = terse`, and that the alert policy exists and is enabled

## 7. specification: close-out

- [ ] 7.1 Extend the Purpose of `components/infrastructure/backend/process/database-conflicts` with the alert. Verify that `openspec validate --strict` passes and `scripts/check-scenario-coverage.py limit-database-waits` reports every scenario covered
