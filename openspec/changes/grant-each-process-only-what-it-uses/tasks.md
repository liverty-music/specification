Each code task lands its tests, marked with the requirement and scenario of `components/infrastructure/backend/process/database-privileges` unless another spec is named.

## 1. backend: roles, grants and the test

- [x] 1.1 Make every SQL statement one the analysis can work out: the `COPY` targets and the listed `DELETE` statements of `musicbrainz-import`, and the statements built from parts (`applyTransition`, the settlement claim, the resale queries). Behaviour stays. Remove `Workflows.Send` and `Workflows.Cancel`, which nothing calls (design decision 3). Verified by 1.2 reporting no statement without a known text.
- [x] 1.2 Add the test of design decision 6: the statements each of the 14 processes reaches, the privileges PostgreSQL's plan names, the comparison with the grants in both directions, and the list of privileges that wait for a release. Verify it with the cases design decision 6 lists, and that the test runs in under 60 seconds in CI.
- [x] 1.3 Migration: the 14 roles and their grants by the rule of design decision 2, with no change to any existing grant. Verified by 1.2 passing for every role. Replace the hand-written lists of `migration_grants_integration_test.go` that 1.2 covers; keep its checks of the owner's personal login and `app_writer`.
- [x] 1.4 Merge. Read-only in production, verify that the migration is applied, that the 14 roles exist without members, and that the ACLs of the existing users are the ones from before.

## 2. cloud-provisioning: identities and roles

- [ ] 2.1 Pulumi: a service account, workload identity binding and database user for each of the 8 jobs, with the Google Cloud roles each one's code uses (design decision 8), `databaseRoles` for them and for `artist-hero-mirror`, and the alert of design decision 7. A unit test checks that each of these 9 users has exactly the role of its own name. Verify with `pulumi preview` that nothing is replaced or deleted.
- [ ] 2.2 **Owner:** run the production `pulumi up` for 2.1.
- [ ] 2.3 Read `pg_auth_members` in production: the 9 users have their role and are still in `cloudsqliamserviceaccount`. Start `artist-hero-mirror` once by hand and see it succeed. If the login membership is gone, assign the roles in a migration instead (design "Risks") and record it in design.md.
- [ ] 2.4 Pulumi: `databaseRoles` for `fan-api`, `admin-console-api`, `organizer-console-api`, `reception-api` and `workflow-worker`, and `concert_discovery` and `sales_reminders` for `backend-app`, whose two jobs start workflows until 4.1. Extend the unit test of 2.1 to all 14 processes, and to `backend-app` with exactly those two roles until 6.1 removes it. Verify with `pulumi preview` that these 6 users are updated in place.
- [ ] 2.5 **Owner:** run the production `pulumi up` for 2.4.
- [ ] 2.6 Read `pg_auth_members` again for the 6 users, and see in the logs that each process opens new connections without an error.

## 3. backend: release on the new roles

Merge nothing of this group before 2.6 is done: a release that holds it needs the roles assigned.

- [ ] 3.1 Migration: the functions `app.start_<workflow>`, their helper and `app.read_workflow_result` of design decision 3, with `EXECUTE` by process. Verify the scenarios "Workflow of another process", "Result of another process's workflow" and "Process writes the records of the workflow engine" as the roles themselves. Extend the test of 1.2 to functions and to the workflow names at each start, and make every name a constant (design decision 6).
- [ ] 3.2 Replace the DBOS client outside the worker by the functions of 3.1, including both formats of a result and the code of a failure (design decision 4). Verify "Workflow of its duties" for a success, a refusal with its code and a repeated start, the continued trace, and the scenarios of `durable-workflows` "Only the workflow worker runs workflows".
- [ ] 3.3 Start only the server of `API_WORKLOAD`, and the webhook server only for `fan` (design decision 5). Verify "Call for another audience" for each of the four, and that all start when it is empty in local development.
- [ ] 3.4 Bring the grants in line with what 3.1 to 3.3 leave in use, with the waiting privileges listed. Rewrite the rules on database roles, new tables and starting a workflow in `AGENTS.md` and the `db-migration-workflow` skill.
- [ ] 3.5 Merge and release. Verify in production that the four APIs and the worker are Ready, that each API answers on its hostname, and that a workflow started by `fan-api` or `admin-console-api` ran to its end with its trace. Start `sales-reminders` and `concert-discovery` once by hand, still as `backend-app`, and see them succeed. Run the Stripe Sandbox E2E.

## 4. cloud-provisioning: the jobs on their own identities

- [ ] 4.1 Give each CronJob its own service account and `DATABASE_USER` in base and overlays; `official-page-check` uses the one of `concert-discovery`. Update the connection budget (the clients no longer hold a `LISTEN` connection). Verify that the rendered manifests name `backend-app` nowhere.
- [ ] 4.2 After the sync, start each of the 9 CronJobs once by hand and see it succeed under its own database user.
- [ ] 4.3 Verify in the connection log of Cloud SQL that no login as `backend-app` happened after 4.1 was applied.

## 5. backend: revoke the old privileges

- [ ] 5.1 Migration: revoke everything granted directly to the users of service accounts in `app`, `dbos` and `musicbrainz`, the users `zitadel` and `backend-app` included, their default privileges, and what PUBLIC holds on objects and functions there. Verify all scenarios of "A process holds only the database privileges its work uses" with a user that has only its role, and that the owner's personal login still reads. Turn on the check of the test for PUBLIC, default privileges, direct grants and schema `dbos` (design decision 6).
- [ ] 5.2 Merge. In production, compare the ACLs with the test's expectation, start each CronJob once more, open one screen of each web app that reads and one that writes, and see no refused statement in the log.
- [ ] 5.3 In a transaction that is rolled back, run a statement outside the work of `venue-coordinates-refresh` under its identity from a one-off Pod. Verify that it is refused and that the alert reaches the admin within 10 minutes ("Statement refused in production").

## 6. cloud-provisioning: remove backend-app

- [ ] 6.1 Pulumi and manifests: remove the service account, bindings, database user and Kubernetes service account `backend-app`, and its mentions in alert texts and runbooks (the Zitadel machine user of the same name stays). Describe in `cloud-sql-access.md` how a new process gets its role and user, and in `dev-shutdown-restart.md` the second `pulumi up` after the migrations (design decision 1). Verify with `pulumi preview` that only these are deleted.
- [ ] 6.2 **Owner:** run the production `pulumi up` for 6.1.
- [ ] 6.3 Verify in production that the database user is gone and every workload is Ready.

## 7. specification: the design document of event delivery

- [ ] 7.1 In `docs/event-delivery-design.md`, rewrite the paragraph on who holds rights on schema `dbos` to the state after 6.3: the workflow worker alone, and every other process starts its workflows through `app.start_<workflow>`. Verify that a search for `backend-app` over `docs/` finds only the Zitadel machine user in `docs/organizer-platform-design.md`.
