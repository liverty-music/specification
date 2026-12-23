## Context

See proposal.md, "Why". This document uses three words throughout:

- **Announcement**: the record that something happened to an entity (`ORDER.paid`), made by the repository method that stores the change.
- **Receiver**: one named reaction to one or more events (`send-order-confirmation` reacts to `ORDER.paid`). There are 40, listed today in `internal/di/consumer_behaviors.go` and `series_image_consumer.go`.
- **Delivery**: one receiver handling one announcement.

Facts the design rests on, checked on 2026-12-23 against backend `efce341e`, cloud-provisioning `ff812504`, the source of DBOS Transact Go v1.11.0 (the version in `go.mod`) and production (read-only):

| Fact | Evidence |
|---|---|
| Every announcement passes one interface, `rdb.Announcer`, on the caller's transaction | `internal/infrastructure/database/rdb/announce.go` |
| 32 events, 40 receivers: 18 only start a workflow, 14 record in PostHog, 4 write only PostgreSQL, 4 call another service or process an image | behavior tables, usecase methods |
| Nothing is in flight in production: the outbox has 0 rows, all 41 durables have 0 pending and 0 unacknowledged messages, `POISON` was never used | read on 2026-12-23 |
| DBOS documents a SQL function, `dbos.enqueue_workflow`, for registering a workflow in the caller's transaction, inside a transaction step too | docs.dbos.dev/golang/tutorials/transaction-tutorial; migration 141 of v1.11.0, applied in production (schema version 142) |
| A workflow registered by that function runs in this repository's Go worker; a rollback leaves nothing; a worker stopped between the commit and the end of the step leaves exactly one delivery per receiver | experiment 1, 2 below |
| A database role without any right on schema `dbos` can register through a `SECURITY DEFINER` function | experiment 1 |
| KEDA scales only `event-consumer` (fixed at 1 in production) and `series-image-consumer` (0 to 1), both on NATS queues | the two `ScaledObject` manifests |

Experiments, on the local PostgreSQL 2026-12-23 (a laptop; production's `db-f1-micro` is slower):

1. Registering as a restricted role: the receiver ran 0.5 s after the commit and got the payload, the id and the trace unchanged.
2. Registering inside a `usecase.Transaction` step, with the worker stopped right after the write: after the restart there was one row and one run of each of the two receivers.
3. Registering in bulk, 4 receivers for each announcement: 1 announcement 11 ms, 1,000 in 1.2 s, 20,000 (80,000 deliveries) in 12.9 s.
4. Running 3,000 deliveries that each write one row, with 5 connections: 41 s, about 75 a second.
5. Two DBOS applications in one database: each ran only its own workflows. With a pool of 2 connections the second application never started a workflow; with 3 and 5 it did. The second application logged a warning because its `ApplicationVersion` was the first one's: a version name belongs to one application.

## Goals / Non-Goals

**Goals**

- One mechanism between the change and the receiver, and one place where a failure shows.
- The announcing code does not change: the repository methods, their `# Announces` sections and the payloads stay.
- At no point of the switch is an announcement lost or handled through both paths.

**Non-Goals**

- Narrowing the rights that the API roles already have on schema `dbos` (the least-privilege change).
- Merging receivers, or changing what a receiver does.

## Decisions

### 1. One delivery is one workflow, registered on the announcing transaction

`Announcer` gets a new implementation that calls one SQL function on the caller's `pgx.Tx`. The function inserts one DBOS workflow for each announcement and receiver:

- workflow name `receive:<receiver>`, workflow id `receive:<receiver>:<announcement id>`;
- input: the announcement's id, subject, time, `about`, trace context, and the payload in binary protobuf (base64 in JSON). The trace travels in the input because the SQL function has no parameter for workflow attributes;
- deadline 7 days;
- priority: the position of the announcement in the list it was recorded with (decision 4).

It handles one and many announcements with one statement, and works the same inside and outside a workflow step.

Alternatives:

- **`dbos.WithEnqueueTransaction`** (Go client): documented only for code outside a workflow ("Not available inside a workflow", `workflow.go`), while many announcements are made in workflow steps. It also needs one call per workflow.
- **One workflow per announcement that starts its receivers**: one more hop and one more thing that can fail before a receiver starts.
- **Register each receiver's final workflow directly** (for example `issue-order` instead of `receive:start-lottery-entry-workflow`): 18 receivers would skip one hop, but which workflow to start depends on the entity's state (`NextStep`), and some receivers start many. The announcing path would hold that logic, and there would be two kinds of receivers.

A receiver that starts a further workflow keeps the business key as that workflow's id (`issue:<order>`), because RPCs wait on those ids and other paths start the same workflows.

### 2. The SQL function is the only door

`app.record_announcements` is written by hand in a migration, `SECURITY DEFINER`, with a fixed `search_path`. It adds the prefix `receive:` itself and always builds the input itself, so a caller can start receivers and nothing else. `EXECUTE` is revoked from `PUBLIC` and granted to the roles that announce. `reception-api`, which today may only insert into the outbox, gets only this right.

A test checks the grants by role (`migration_grants_integration_test.go`) and that a role with only `EXECUTE` cannot read or write schema `dbos`.

### 3. One table of receivers

One Go table replaces the behavior tables, the 16 Stream manifests and the 41 Consumer manifests. A row has: receiver name, subjects, queue, application (decision 5). The announcers read it to know what to register. The process that runs the receivers checks, when it starts, that it has a handler for each of its rows, and stops with the name of the receiver when one is missing. A handler without a row is allowed: a receiver that is being removed needs it (below).

Adding a receiver is one row and one handler. While a release rolls out, an API server may register a receiver that the old worker does not know. The old worker logs an error and leaves the run `PENDING`; the new worker takes it up at its start, because the executor id is fixed (`queue.go` `startDequeuedWorkflows`, recovery at launch). **Removing** a receiver takes two releases: first its row, then, when no run of it is left, its handler. The table's doc comment says so.

### 4. Queues limit starts, by what the receiver calls

| Queue | Receivers | Starts |
|---|---|---|
| `announcements` | those that start a workflow or write PostgreSQL | 20 a second (task 2.8 measures it) |
| `analytics` | the 14 `track-*` | 10 a second |
| `artist-lookup` | `refresh-artist`, `resolve-artist-image` (Wikidata, fanart.tv) | 1 a second |
| `ticket-sale-search` | `discover-ticket-sales-on-tracking` (Gemini) | 8 a minute, as `concert-search` |
| `series-image` | `process-series-image` | 12 a minute |

All of them limit starts, not running workflows, as `AGENTS.md` "Durable workflows" requires: a run waiting an hour for its next try must not hold a place. Today NATS hands a receiver one message at a time, which is what paced the external calls. One image can need most of the memory of the series image process, so that process also handles one image at a time with a lock held only while an attempt runs, not while a run waits for its next try.

Receivers share queues, so a draw that announces 20,000 results at once must not make the confirmation of the next paid Order wait behind it. DBOS starts the lowest `priority` first, then the oldest (`system_database.go`, `ORDER BY priority ASC, created_at ASC`), on every queue. The priority of a delivery is therefore the position of its announcement in the list it was recorded with: an announcement made alone has position 1 and starts before all but the first of a large list. A queue per receiver, as the durables are today, would give the same result with 40 queues to poll.

Order between deliveries is not promised, as today (a redelivered message already came later). The receivers that write state guard it in SQL (`UpsertIfReplaceable`).

### 5. The series image process is its own DBOS application

It keeps its name, `series-image-consumer`, its image, its database role and its place outside the worker, because libvips decodes files that people upload. It runs an application `liverty-music-series-image` with its own `ExecutorID` and its own `ApplicationVersion` (`series-image-1`, experiment 5). DBOS gives a workflow only to the application that owns it, so neither process can take the other's work.

It is always on with 1 replica. Its pool grows from 1 to 3 connections (experiment 5), and its role gets the rights a DBOS application needs on schema `dbos`. This is wider than today. The role already reads and writes every product table, Orders included, but it cannot reach schema `dbos`; after this change, code that takes over the image process could also change or start any workflow, payments included, because DBOS separates applications in its queries, not by database rights. The owner accepts this with the plan until the least-privilege change, which narrows the same right of `organizer-console-api`.

The scheduled jobs of the worker (`report-workflows-needing-admin`, `delete-old-workflows`) list only the worker's application by default. They must name both applications (`WithFilterApplicationName`), so a failed image reaches the same alert and old records are deleted by the same job.

`Client.Fork` gives every fork the worker's `ApplicationVersion` today. A fork of an image run would then wait forever, because a process starts only the runs of its own version. It must keep the version of the run it forks. `Resume` keeps the version already.

Alternatives: run it in the worker (loses the isolation the owner decided to keep); a second `dbos` schema for it (rights would be separated at once, but every DBOS upgrade would migrate two schemas and the reports would read both; the least-privilege change decides on it together with the API roles).

### 6. PostHog receivers wait for PostHog's answer

`Capture` only puts the event in memory, so a receiver would be recorded as successful before anything was sent. The analytics port gets a second method that waits. The adapter keeps the official SDK: it enqueues the event, flushes, and waits for the SDK's `Callback` for that event's UUID.

- Success: PostHog accepted the event.
- A retryable failure, no answer, or a full SDK queue: Unavailable, so the step is tried again.
- An event PostHog drops, or a request it refuses (401, 402): Internal, so an admin sees it.

A repeated send has the same `uuid` and time, which PostHog uses to keep one event. `Capture` stays for the pipeline signals, which are best effort by design.

### 7. What an admin sees

- The gauge `event_delivery.oldest_undelivered_age_seconds` keeps its name and its alert (above 600 seconds). It now measures the oldest `receive:*` workflow that has not started, in both applications: one that is `ENQUEUED`, or one that is `PENDING` for a receiver that is not in the table of the worker that reports (an old worker took it, decision 3). While both paths run (step 2 below) it is the larger of this and the outbox's.
- The report also logs, as today, one line for the oldest such delivery: the receiver, the event and the time it was recorded. The alert's text points to that line.
- The worker both runs receivers and reports the gauge, so a worker that does not run at all reports nothing, and the alert, which only compares a value, stays silent. The forwarder has the same gap today. The alert gets a second condition: the gauge is absent for 10 minutes.
- A delivery that failed appears in **Workflow Needs Admin** with the receiver in its name, and the existing runbook resumes it.
- The alerts on the poison queue, the JetStream backlog and the event consumer's errors go.

### 8. Personal data

A workflow record is kept 30 days, or until an admin resolves it. The input of a delivery holds the announcement's payload, so the email address in `USER.created` is kept 30 days instead of 7. The rule on what an announcement may carry does not change: no full name, phone number, push address or keys.

## Preview and approval

- **Preview: no.** Nothing on a screen changes, and the preview lane writes to the production database, so it cannot show a delivery separately.
- **Approval before archive: yes.** The change carries the payment and ticket flows and removes infrastructure.

## Scenarios without a test of their own

@spec-manual components/infrastructure/backend/process/event-delivery "Workflow worker stopped" -- the absence condition of the alert policy on `event_delivery.oldest_undelivered_age_seconds`, read in production after task 5.5

## Migration Plan

Each step can be undone until the next one starts.

1. **cloud-provisioning** prepares: `series-image-consumer` runs 1 fixed replica with 3 connections and no `ScaledObject`; the PostHog settings of `workflow-worker` leave `event-consumer-config`. The running code is not affected.
2. **backend, first release**: the migration adds the function and the grants. Announcers register workflows; both processes run the receivers. The forwarder and the consumers stay, to drain what the old Pods still announce. An announcement takes exactly one path, chosen by the Pod that makes it. A workflow registered before the new worker first runs waits, because the new queues are not stored yet.
   - Undo: go back to the previous release. New announcements take the old path. The first release has stored its queues in the database, and a DBOS process reads every stored queue of its application (`queue.go` `queuesToListen`). The worker's `ApplicationVersion` is the constant `"1"` in the previous release and stays `"1"` in this change (only the image process has a version of its own, decision 5), so the old worker takes the workflows already registered, logs an error for each and leaves them `PENDING`. None is lost: the worker of the returning release takes them up when it starts. Until then their receivers do not run and the old gauge does not show them, so return to the release soon, and compare the number of `receive:*` workflows that are `PENDING` before and after.
3. **Drained**: every Pod and CronJob, `fan-api-candidate` included, runs the first release and no Job of an older one is running; the outbox has 0 rows; every durable has 0 pending and 0 unacknowledged messages; and every message in the stream `POISON` is resolved. A message goes there when its receiver failed for good, and is then acknowledged, so the durables show 0 although the work was not done. `POISON` was empty on 2026-12-23. Then **cloud-provisioning** removes `event-consumer`.
4. **backend, second release**: removes the forwarder, the consumers, watermill, NATS and `NATS_URL`. Once it runs everywhere, a migration drops `watermill_events_outbox`.
5. **cloud-provisioning** removes `NATS_URL`, then the Stream and Consumer resources while their controller still runs (it clears their finalizers), then NATS, the controller and KEDA, then the alerts.

Database connections: 21 of 37 always on today, 23 during steps 1 to 3, 21 after step 3 (`event-consumer` 2 fewer, `series-image-consumer` 2 more).

## Risks / Trade-offs

- [A very large draw registers its deliveries in one transaction: 80,000 took 13 s locally, and running them at 20 a second takes over an hour, so the undelivered alert opens for a backlog that is draining] → Accepted: production has had no lottery entry yet (the stream `LOTTERY_ENTRY` is at 0), and the draw is a workflow, not a request. Record the production numbers in task 2.8. A sale of 100,000 entries or more needs a new measurement first.
- [`enqueue_workflow` is a function of a library, and an upgrade may change it] → Its parameters are passed by name, and the integration tests of decision 2 run against the schema of the pinned version.
- [A release rolls every workload at once, and each holds two pools for minutes; the margin is 2 connections smaller in steps 1 to 3] → The API servers retry; the period lasts one release.
- [Deliveries take connections of the worker, which also runs payments] → The start limit of `announcements` is set by measurement with payments running (task 2.8).
- [A product analytics outage leaves runs waiting for up to an hour between tries] → They have their own queue, which limits starts only.
