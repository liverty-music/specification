## Why

A backend process that is taken over can do in PostgreSQL whatever its role may do, and most roles may do nearly everything. In production `fan-api`, `admin-console-api`, `workflow-worker` and the role `backend-app`, which nine scheduled jobs share, can each read and change every product table. They and `organizer-console-api` can also write the records of the workflow engine, so any of them can start any workflow, and the workflow worker then runs it with the payment provider's key. The database audit of 2026-12-22 named the cause: privileges are handed out by default, to every role and for every table that is added later, instead of where they are used.

## What Changes

- Every process gets a database role of its own that holds only what its code uses: `SELECT`, `INSERT` and `DELETE` by table, `UPDATE` by column. The job that refreshes venue coordinates, for example, goes from every table to three columns of one table.
- The jobs that share `backend-app` get one identity (service account and database user) each, and `backend-app` is removed.
- Only the workflow worker reaches the records of the workflow engine. Any other process can start only the workflows of its own duties; only the fan API and the admin console API also read results, of the workflows they start.
- Each API process serves only the API of its own audience. Today each one runs the servers of all four and relies on refusing the foreign calls.
- A table added later is reachable by nobody until a migration grants it.
- A test works out from the code which privileges each process needs and compares them with the privileges the migrations grant. Any difference, missing or surplus, fails CI. This replaces the hand-written lists of the present test.
- An admin is alerted when PostgreSQL refuses a statement of a backend process for a missing privilege.

No screen, fan action or RPC changes, so no analytics event is added. The password of `postgres` does not change (decided with `close-urgent-db-gaps`).

## Capabilities

### New Capabilities

- `components/infrastructure/backend/process/database-privileges`: what each backend process can do in the database, which workflows it can start, and that a refused statement is reported.

### Modified Capabilities

- `components/infrastructure/backend/process/durable-workflows`: API servers and jobs start workflows, and only the fan API and the admin console API wait for their results; they no longer send signals, which none of them does today.

## Impact

- **backend**: migrations (roles, grants, functions, revocation), `internal/infrastructure/workflow` (the client of the API servers and jobs), `internal/di` and `cmd/api` (one server for each API process), the grants test, `AGENTS.md`.
- **cloud-provisioning**: a service account and database user for each of 8 jobs, the database role of every backend user, the job manifests, one alert policy, runbooks; `backend-app` goes. The owner runs the production `pulumi up` three times.
- **Sibling changes**: `keep-resale-clear-of-admission` gives `reception-api` read access to more tables, and `keep-one-event-per-concert` changes tables and queries of schema `app`. Whichever merges after the test exists grants to the new roles what the test names; if one merges first, the first task here picks its queries up from `main`.
- **Out of scope**: the Google Cloud roles of the processes that already have an identity, the timeouts and logged bind values the audit lists separately, and moving the image decoding of `artist-hero-mirror` to another process.
