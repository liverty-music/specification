## Context

See proposal.md, "Why". This document uses three words throughout:

- **Announcement**: the record that something happened to an entity (`ORDER.paid`), made by the repository method that stores the change.
- **Receiver**: one named reaction to one or more events (`send-order-confirmation` reacts to `ORDER.paid`). There are 40, listed today in `internal/di/consumer_behaviors.go` and `series_image_consumer.go`.
- **Delivery**: one receiver handling one announcement.
- **Series image process**: the backend process that decodes uploaded series images. Today `series-image-consumer`, after this change `series-image-processor` (decision 5).

Facts the design rests on, checked on 2026-12-23 against backend `efce341e`, cloud-provisioning `ff812504`, the source of DBOS Transact Go v1.11.0 (the version in `go.mod`) and production (read-only):

| Fact | Evidence |
|---|---|
| Every announcement passes one interface, `rdb.Announcer`, on the caller's transaction | `internal/infrastructure/database/rdb/announce.go` |
| 32 events, 40 receivers: 18 only start a workflow, 14 record in PostHog, 4 write only PostgreSQL, 4 call another service or process an image | behavior tables, usecase methods |
| Nothing is in flight in production: the outbox has 0 rows, all 41 durables have 0 pending and 0 unacknowledged messages, `POISON` was never used | read on 2026-12-23 |
| DBOS documents a SQL function, `dbos.enqueue_workflow`, for registering a workflow in the caller's transaction, inside a transaction step too | docs.dbos.dev/golang/tutorials/transaction-tutorial; migration 141 of v1.11.0, applied in production (schema version 142) |
| A workflow registered by that function runs in this repository's Go worker; a rollback leaves nothing; a worker stopped between the commit and the end of the step leaves the announcement recorded once | experiments 1, 2 below |
| A database role without any right on schema `dbos` can register through a `SECURITY DEFINER` function | experiment 1 |
| Of processing a series image, only `SeriesImageProcessor.ProcessImage` decodes the file. It takes bytes and returns two images, and uses neither database nor storage | `internal/entity/series_image_processor.go`, `internal/usecase/series_image_uc.go` |
| `series-image-consumer` decodes uploaded files while it can read and write every product table and both buckets | grant migration `20261012230000`, `object-storage.ts` |
| `workflow-worker` runs under the service account and database role of `fan-api` | its `deployment.yaml`, `serviceAccountName: fan-api` |
| KEDA scales only `event-consumer` (fixed at 1 in production) and `series-image-consumer` (0 to 1), both on NATS queues | the two `ScaledObject` manifests |

Experiments, on the local PostgreSQL 2026-12-23 (a laptop; production's `db-f1-micro` is slower). Experiments 2 and 6 ran with the first version of the function, which registered one workflow for each receiver; the insert and the queue they test are the same:

1. Registering one workflow for each announcement as a restricted role: the role cannot read schema `dbos`, a rollback leaves nothing, and the receiver gets the id and the trace unchanged. From the insert to the start of the receiver, through both workflows, 20 samples: 0.29 s to 0.33 s, median 0.31 s. This was with queues read every 0.2 seconds; read once a second, as decision 4 now says, 40 samples took 0.05 s to 1.95 s, median 1.4 s.
2. Registering inside a `usecase.Transaction` step, with the worker stopped right after the write: after the restart the write and the registered workflows existed once.
3. Stopping the worker after it had started the first of two receivers: after the restart each of the two ran once.
4. Registering in bulk: 1 announcement 10 ms, 1,000 in 0.07 s, 20,000 in 1.2 s. With one workflow for each of 4 receivers instead, 20,000 took 12.9 s.
5. One announcement made alone 10 s after a list of 1,000, with 20 starts a second and queues read every 0.2 seconds: its receiver ran after 0.6 s, when 220 of the list's 2,000 deliveries were done.
6. Running 3,000 deliveries that each write one row, with 5 connections: 41 s, about 75 a second.

## Goals / Non-Goals

**Goals**

- One mechanism between the change and the receiver, and one place where a failure shows.
- The announcing code does not change: the repository methods, their `# Announces` sections and the payloads stay.
- At no point of the switch is an announcement lost or handled through both paths.

**Non-Goals**

- Narrowing the rights that the API roles already have on schema `dbos` (the least-privilege change).
- Merging receivers, or changing what a receiver does.

## Decisions

### 1. The change records one workflow; the worker starts the receivers

The announcing repository method keeps its one line, `announce(...)`. `Announcer` gets a new implementation that calls one SQL function on the caller's `pgx.Tx`. For each announcement the function inserts one DBOS workflow, `deliver-announcement`, with the id `deliver-announcement:<announcement id>`.

In the workflow worker, `deliver-announcement` looks up the receivers of the event in the table of receivers (decision 3) and starts one workflow for each: name `receive:<receiver>`, id `receive:<receiver>:<announcement id>`. Then it ends. The receivers run on their own.

So each part has one responsibility and one kind of test:

| Part | Does | Tested by |
|---|---|---|
| repository method | stores the change and announces it, together | a database test: the change and the announcement exist, or neither; a failing `Announcer` undoes the change |
| `deliver-announcement` | starts every receiver of the event once | a table test over all events, and a stop between two receivers |
| receiver | one reaction | its existing usecase test |

The input of both workflows is the announcement: id, subject, time, `about`, trace context, position in the list it was recorded with, and the payload in binary protobuf (base64 in JSON). The trace travels in the input because the SQL function has no parameter for workflow attributes. Both workflows have a deadline of 7 days, except `process-series-image` (decision 5).

The list of receivers is read in a step, so a resumed run starts the same ones.

**An event the worker does not know.** During a release an API server can be newer than the worker and announce a new event. The old worker must not end that announcement as delivered to nobody. `deliver-announcement` therefore fails with Unavailable for a subject that is not in its table, and is tried again until a worker that knows the subject runs.

DBOS documents this form: inside the transaction that stores the change, call `dbos.enqueue_workflow` (docs.dbos.dev/python/examples/outbox, "Transactionally Enqueuing a Workflow"; the example is Python, the function is the same). Alternatives:

- **One workflow that stores the change and then runs every reaction as a step**, the other form on that page: the code that makes an Order Paid would have to know the confirmation email, the ticket journey and product analytics, and changes made by a plain RPC (an admission) would have to become workflows.
- **Register one workflow for each receiver in the transaction of the change**, the first version of this plan: every API server would need the table of receivers, a draw would write four times as many rows while it holds its locks (12.9 s instead of 1.2 s for 20,000 entries), and the table would differ between processes during a release. It saves one hop through a queue that is read every 0.2 s.
- **`dbos.WithEnqueueTransaction`** (Go client): documented only for code outside a workflow ("Not available inside a workflow", `workflow.go`), while many announcements are made in workflow steps.

A receiver that starts a further workflow keeps the business key as that workflow's id (`issue:<order>`), because RPCs wait on those ids and other paths start the same workflows.

**The steps of a receiver** follow the rule every workflow has (`durable-workflows`, "A failure is never recorded as a success"): a step that writes the database calls no other service. Today a receiver is one method that may do both, so three kinds change shape, not behaviour:

| Receiver | Steps |
|---|---|
| starts a workflow (18) or records in PostHog (14) | that one call |
| writes only PostgreSQL (4) | one transaction step |
| asks another service, then stores the answer: `refresh-artist`, `resolve-artist-image` | one step asks and records the answer, one transaction step stores it |
| `discover-ticket-sales-on-tracking` | one step reads the performers of the concert, then the receiver starts `discover-ticket-sales` for the first and ends. That workflow makes the search for one performer and starts itself for the next, also when the search failed, so performers who share a Series pay one search. It asks Gemini in one step and stores the answer in a transaction step, so an answered search is not paid a second time when the worker stops in between. The runs for one Artist run one after the other: when several fans start tracking at the same time, the later runs find the first one's search recorded. Gemini bills a search that times out, so a search that fails for the moment is tried 3 times and then left to the daily run, as today; a failed search is the result of the run, not an error, because an admin could do nothing about it. Two events of one Series whose first performers differ can still pay the shared Series' search twice when fans start tracking both within the same minute; a lock over all searches would prevent it, but a search waiting for its next try would then hold up every other Artist's |
| `process-series-image` | decision 5 |

A repository method called in a transaction step joins that transaction; the ones that open their own today (`SeriesImage.ReplaceCover`) change. The methods the old consumers call stay until step 7 of the migration, because those consumers still drain.

### 2. The SQL function is the only door

`app.record_announcements` is written by hand in a migration, `SECURITY DEFINER`, with a fixed `search_path`. The workflow name, the queue, the id prefix and the application are fixed in it, so a caller can record announcements and nothing else. `EXECUTE` is revoked from `PUBLIC` and granted to the roles that announce. `reception-api`, which today may only insert into the outbox, gets only this right.

A test checks the grants by role (`migration_grants_integration_test.go`), that a role with only `EXECUTE` cannot read or write schema `dbos`, and that the names in the function equal the Go constants.

### 3. One table of receivers, in the worker

One Go table replaces the behavior tables, the 16 Stream manifests and the 41 Consumer manifests. A row has: receiver name, subjects, queue, handler. Only the worker reads it. The handler is part of the row, so a receiver without code cannot be declared.

- **Adding** a receiver is one row. Announcements made before the new worker runs do not reach it.
- **Removing** a receiver takes two releases: first the row keeps its handler and loses its subjects, then, when no run of it is left, the row goes. The table's doc comment says so.

### 4. Queues limit starts, by what the receiver calls

| Queue | Workflows | Starts |
|---|---|---|
| `announcements` | `deliver-announcement` | 5 a second (measured below) |
| `deliveries` | the receivers that start a workflow or write PostgreSQL | 5 a second (measured below) |
| `analytics` | the 14 `track-*` | 10 a second |
| `artist-lookup` | `refresh-artist`, `resolve-artist-image` (Wikidata, fanart.tv) | 1 a second |
| `ticket-sale-search` | `discover-ticket-sales` (Gemini), one at a time for each Artist | 8 a minute, as `concert-search` |
| `series-image` | `process-series-image` | 12 a minute |

All of them limit starts, not running workflows, as `AGENTS.md` "Durable workflows" requires: a run waiting an hour for its next try must not hold a place. Today NATS hands a receiver one message at a time, which is what paced the external calls. `announcements` has its own queue so that a backlog of receivers does not keep new announcements from being handed out.

The worker reads each of these queues about once a second, DBOS's default. Only `checkout` and `in-order` are read every 0.2 seconds, because a person waits for their workflows. A read is a transaction that rolls back when the queue is empty, so its cost does not depend on how much is announced. v1.194.0 read `announcements` and `deliveries` every 0.2 seconds, and production's `db-f1-micro` went from 9.8 to about 19 rollbacks a second and from 0.15 to between 0.17 and 0.20 CPU (task 5.11, readings below). The limit of these two queues is counted over 0.9 seconds: DBOS varies the interval by 5%, and a limit counted over a whole second leaves about every other read without a start. Measured with a limit of 5: 3.5 starts a second with a period of 1 second, 4.9 with 0.9 seconds, 4.8 with the 0.2 second interval.

Production's database before and after v1.194.1, which reads the two queues once a second and holds the faster report of decision 7:

| | Before v1.194.0 | v1.194.0 | v1.194.1, 2026-12-24 05:50 to 07:40 UTC |
|---|---|---|---|
| Statements over 1 second | 0 to 4 a day | 33 to 119 an hour | 0 from 06:00 UTC |
| Execution time of the worker's queries, each second | about 2 ms | 33 to 110 ms | 3 ms |
| Pages swapped in, each second | 13 to 20 | 24 to 87 | 10 to 21 |
| CPU | 0.15 | 0.17 to 0.20 | 0.16 to 0.17 |
| Rollbacks a second | 9.8 | 17 to 22 | 14.9 |
| `NotificationService/List` | median 0.83 s, slowest 2.1 s (188 requests) | median 5.2 s, slowest 9.9 s (14) | 1.1 s and 0.5 s (2, at 08:06 UTC) |
| `ConcertService/ListFollowed` | median 0.64 s, slowest 1.6 s (134) | median 2.4 s, slowest 7.9 s (13) | 1.0 s (1, at 08:06 UTC) |

The rollbacks stay above 9.8 because this change also added `analytics`, `artist-lookup`, `ticket-sale-search` and `series-image`, each read once a second.

A draw that announces 20,000 results at once must not make the confirmation of the next paid Order wait behind it. DBOS starts the lowest `priority` first, then the oldest (`system_database.go`, `ORDER BY priority ASC, created_at ASC`), on every queue. The priority of both workflows is the position of the announcement in the list it was recorded with: an announcement made alone has position 1 and starts before all but the first of a large list (experiment 5). A queue per receiver, as the durables are today, would give the same result with 40 queues to poll.

**How the two limits of 5 were chosen** (task 5.5). The worker also runs payments, so the limits are the greatest at which a payment workflow is not slowed by more than 1 second. The measurement ran the worker with production's 0.2 CPU, 256 MiB and pool of 5 connections against PostgreSQL 18 with 0.5 CPU and 600 MiB, about a `db-f1-micro`. It recorded a draw of 20,000 entries with 4 receivers each, two of which start a further workflow, and then ran 40 payment workflows of 3 external calls and 3 transactions, one after another, while the draw was handed out:

| Starts a second, on each of the two queues | CPU limit of the worker | Payment workflow, median | slowest |
|---|---|---|---|
| none, no draw waiting | 0.2 | 1.7 s | 1.8 to 2.1 s |
| 3 | 0.2 | 1.8 s | 3.2 s |
| **5** | 0.2 | 1.9 s | 2.7 s |
| 10 | 0.2 | 9.3 s | 10.8 s |
| 20 | 0.2 | 6.8 s | 10.5 s |
| 10 | 1 | 1.8 s | 3.1 s |
| 20 | 1 | 3.4 s | 13.8 s |

The worker's CPU limit is what a higher start limit runs into first: with 1 CPU, 10 a second slow the median by 0.1 seconds. Recording the 20,000 announcements in one transaction took 2 to 5 seconds. The two queues were read every 0.2 seconds in this measurement; read once a second they start as many workflows with fewer reads, so the limits stay.

Order between deliveries is not promised, as today (a redelivered message already came later). The receivers that write state guard it in SQL (`UpsertIfReplaceable`).

### 5. Decoding an uploaded image runs in a process that can reach nothing

libvips, a C library, decodes files that people upload. That is why it runs outside the other processes. But the process it runs in can change every product table and both buckets, so whoever takes it over gets nearly everything. The boundary moves to the one call that decodes:

- `process-series-image` is a receiver in the worker like the other 39. `SeriesImageUseCase.Process` becomes a workflow method with one effect in each step, and no step records image bytes:
  1. make and store the thumb: read the original, have it rendered, write the object;
  2. the same for the large variant;
  3. switch the cover, in a transaction step that locks the Series first. It records which SeriesImage has to go: the replaced cover, or the processed image itself when its Series is gone or has a newer cover. In that second case, which is an outcome and not an error, the same transaction deletes the row of the processed image;
  4. delete the variants of the SeriesImage that has to go, if there is one;
  5. delete the original.

  Steps 4 and 5 are tried again like any step. If the storage still refuses at the deadline, an admin hears of the files left over; the new cover has been served since step 3.

  An unusable original goes from step 1 to step 5. The original is read and decoded twice, because its bytes may not be kept between steps.
- **An older image never replaces a newer cover.** Images of one Series are processed side by side, so the first of two can finish last, after a retry. Today `ReplaceCover` would then make the older one the cover and delete the newer one. It now locks the Series and compares the ids. They are UUIDv7, which start with the time the upload was requested, in milliseconds. Two API Pods whose clocks differ could swap two uploads requested within that difference; a member who picks one image after another is slower than that. An image that lost is deleted with its files, and so is one whose Series is gone, whose variants stay in the bucket today.
- The port `SeriesImageRenderer` (one original and one variant in, that variant out) gets an implementation that calls the new process over Connect. It replaces `SeriesImageProcessor`, which returns both variants at once and stays until the old consumer is removed (step 7 of the migration): `rpc.backend.series_image.v1.SeriesImageService.RenderVariant` takes the original and which variant to make, and returns that variant. InvalidArgument still means an unusable image; a process that does not answer is Unavailable and is tried again.
- The new process, `series-image-processor`, does only that. It has no database role, no storage role, no secret, and no service account token. A NetworkPolicy lets in only the worker and the kubelet's probes, and lets out only the telemetry collector and DNS. It follows the identity service, the existing process that is reached only inside the cluster.
- The proto released as `v0.134.0` caps `SeriesImageOriginal` at 10,485,760 bytes. A `RenderVariantRequest` that carries an original of that size is a few bytes larger, so the "request limit of 10 MiB" of task 3.2 has to leave room for the message around the original (for example 10 MiB plus 64 KiB); a limit of exactly 10,485,760 bytes would refuse the largest allowed original.
- It decodes one image at a time, because one image can need most of its memory. A request that waits longer than the caller allows fails and is tried again.
- Its memory limit is 1 GiB, as for `series-image-consumer`. The plan said 512 MiB; task 3.2 measured the largest accepted originals (8000×6250 px, 4 requests in a row, 1 CPU, no memory limit in the way), and an interlaced PNG stopped the process at 512 MiB:

  | Original | Peak memory | Time for one variant |
  |---|---|---|
  | baseline JPEG | under 281 MiB | 0.8 s |
  | PNG, 16 bits a channel | 363 MiB | 5 to 7 s |
  | progressive JPEG | 414 MiB | 2 to 3 s |
  | lossless WebP | 464 MiB | 5 to 7 s |
  | interlaced PNG, 16 bits a channel | 707 MiB | 6 to 8 s |

  Between requests it holds 40 to 155 MiB. A 0.25 CPU limit makes a request about 4 times slower. These numbers need libvips without its operation cache, which kept a decoded image while the next one was decoded.
- The worker, too, works on one image at a time: a try of step 1 or 2 takes the only place before it reads the original and gives it back when the try ends, also when it failed. So at most one original (10 MiB) and one variant are in the worker's memory. A run that waits for its next try holds no place. This is a lock in the worker, not a queue limit, because a queue limit would count waiting runs.
- It runs 1 fixed replica. Without a queue length to scale on, nothing would start it.

`process-series-image` has a deadline of 1 hour, not 7 days: a member waits for the cover, and an image process that is down would otherwise be reported only after 7 days. The tries come at doubling intervals, the last two about 34 minutes after the first and then past the hour. So an image process that is back within 30 minutes still gets the image; after that an admin runs it again.

**The worker gets its own service account.** The worker now needs both buckets. It runs as `fan-api` today, so the grant would also reach the API that faces the internet. The worker therefore runs as `workflow-worker`, with its own service account and database role. The role gets the rights the worker has today, which include reading the copy of the MusicBrainz catalog (schema `musicbrainz`); narrowing them stays in the least-privilege change.

Alternatives:

- **The image process runs the receiver as a second DBOS application**, the first version of this plan: it would keep its rights on every product table and gain the right to change every workflow, payments included, because DBOS separates applications in its queries, not by database rights. It also needs its own version, a rule for forks and a larger pool.
- **Decode in the worker**: a file that breaks libvips would stop, or take over, the process that runs payments.
- **Cloud Run, scaled to zero**: saves the 256 MiB the Pod reserves, but adds a second platform to deploy to and to give access, for one call.
- **Give the image process the two buckets instead of the worker**: no new service account, but whoever takes it over could replace every served image.

`artist-hero-mirror`, a daily CronJob, has the same weakness: it decodes images from fanart.tv while it can write the database and the served bucket. No announcement reaches it, so it is not part of this change; `RenderVariant` gives it a place to move to.

### 6. PostHog receivers wait for PostHog's answer

`Capture` only puts the event in memory, so a receiver would be recorded as successful before anything was sent. The analytics port gets a second method that waits. The adapter keeps the official SDK: it enqueues the event, flushes, and waits for the SDK's `Callback` for that event's UUID.

- Success: PostHog accepted the event.
- A retryable failure, no answer, or a full SDK queue: Unavailable, so the step is tried again.
- An event PostHog drops, or a request it refuses (401, 402): Internal, so an admin sees it.

A repeated send has the same `uuid` and time, which PostHog uses to keep one event. `Capture` stays for the pipeline signals, which are best effort by design.

### 7. What an admin sees

- The gauge `event_delivery.oldest_undelivered_age_seconds` keeps its name and its alert (above 600 seconds). It now measures how long the `deliver-announcement` or `receive:*` workflow held up the longest has waited to start: one that is `ENQUEUED`, or one that is `PENDING` under a name the reporting worker does not have (an old worker took it, or a receiver was removed too early). A `deliver-announcement` that waits for a worker that knows its event counts too. The time does not count from the record of the announcement: the queues limit starts, so the last of 20,000 entries waits more than an hour while everything works. An `ENQUEUED` one is held up since its queue last started a workflow, a `PENDING` one since a worker took it, and neither since before it was recorded. While both paths run (step 5 below) it is the larger of this and the outbox's.
- The report finds what has not started through DBOS's two partial indexes, one for `ENQUEUED` and `PENDING` and one for `DELAYED`, and looks up the last start once for each queue in which something waits, so its cost does not grow with the ended workflows. The query of v1.194.0 named the three states in one list, which fits neither index, so it read all 107,000 stored workflows every 5 minutes and took 2 to 7 seconds in production (task 5.11).
- The report also logs, as today, one line for that workflow: the event, the time it was recorded and, when its receivers were started, the receiver. The alert's text points to that line.
- The worker both runs receivers and reports the gauge, so a worker that does not run at all reports nothing, and the alert, which only compares a value, stays silent. The forwarder has the same gap today. A second alert, **Workflow Worker Not Reporting**, opens when the gauge is absent for 10 minutes. It is a policy of its own because the Monitoring API accepts a PromQL condition only as the single condition of a policy; an absence condition of the other kind closes after an hour while the worker is still down.
- A delivery that failed appears in **Workflow Needs Admin** with the receiver in its name, and the existing runbook resumes it.
- The alerts on the poison queue, the JetStream backlog and the event consumer's errors go.
- **Backend Goroutine Leak** covers every long-running process. `event-consumer` and `series-image-consumer` sampled the goroutine leak profile; `workflow-worker` and `series-image-processor` took over their work without it, and nothing reported the gap, because the sampling was off by default and a process that does not sample looks like one without leaks. So `workflow-worker`, `series-image-processor` and `identity` start it too, and the setting that turned it on, `GOROUTINE_LEAK_DETECTION_ENABLED`, goes. The alert groups by the metric label `workload`, the process's `TELEMETRY_SERVICE_NAME`: each of the three has its own, and the API servers share `liverty-music-backend`, where the resource label `task_id` tells the Pod.

### 8. Personal data

A workflow record is kept 30 days, or until an admin resolves it. The input holds the announcement's payload, so the email address in `USER.created` is kept 30 days instead of 7. The rule on what an announcement may carry does not change: no full name, phone number, push address or keys.

## Preview and approval

- **Preview: no.** Nothing on a screen changes, and the preview lane writes to the production database, so it cannot show a delivery separately.
- **Approval before archive: yes.** The change carries the payment and ticket flows and removes infrastructure.

## Scenarios without a test of their own

@spec-manual components/infrastructure/backend/process/database-credentials "Database structure changed" -- the migration of task 7.3 was applied in production on 2026-12-25 at 00:31:48 UTC (Migration Plan step 7); the change does not alter how a migration signs in
@spec-manual components/infrastructure/backend/process/identity-provider-credentials "Process with no access" -- production NetworkPolicy `identity-ingress` admits only workflow-worker (9100), admin-console-api (9101) and fan-api and its candidate (9102), besides the health port (read 2026-12-25); series-image-processor cannot open a connection to identity (task 4.3)
@spec-manual components/infrastructure/backend/process/identity-provider-credentials "Request from outside the cluster" -- production Service `identity` is ClusterIP and no HTTPRoute in namespace backend names it (read 2026-12-25)
@spec-manual components/infrastructure/backend/process/durable-workflows "Code that would be recorded" -- a rule on how steps are written, with no behavior to run: reviewed in the code review of every workflow step; the neighbouring scenario "Code carried by the step's email" is tested
@spec-manual components/infrastructure/backend/process/event-delivery "Workflow worker stopped" -- the absence condition of the alert policy on `event_delivery.oldest_undelivered_age_seconds`, read in production after task 8.5
@spec-manual components/infrastructure/backend/process/goroutine-leak-detection "Another Pod asks for the profile" -- the listener binds to the Pod's loopback address, read in production after the release of task 8b.1
@spec-manual components/infrastructure/backend/process/goroutine-leak-detection "Leak that stays" -- the alert policy `Backend Goroutine Leak` and the series of the metric, read in production after the release of task 8b.1
@spec-manual components/infrastructure/backend/process/series-image-isolation "Image process taken over" -- the NetworkPolicy and the empty set of roles, tried from a shell in the production Pod in task 4.3
@spec-manual components/infrastructure/backend/process/series-image-isolation "Request from another process" -- the NetworkPolicy, tried from another production Pod in task 4.3

## Migration Plan

Each step can be undone until the next one starts. Steps 1 to 4 move the decoding, 5 and 6 switch the delivery, 7 and 8 remove what is left. The numbers are the sections of tasks.md.

1. **specification**: the proto of `RenderVariant` and its release.
2. **cloud-provisioning**: the service account, database user and bucket rights of `workflow-worker` (Pulumi). Nothing uses them yet.
3. **backend, first release**: the migration that gives the database role `workflow-worker` the rights `fan-api` has, and the image `series-image-processor`. Nothing calls it yet.
4. **cloud-provisioning**: deploys `series-image-processor`, and runs the worker as `workflow-worker`. The old path still processes images.
   - Undo: point the worker back to `fan-api`.
5. **backend, second release**: the migration adds the function and its grants. Announcers record workflows, and the worker runs all 40 receivers. The forwarder and both consumers stay, to drain what the old Pods still announce. An announcement takes exactly one path, chosen by the Pod that makes it. A workflow recorded before the new worker first runs waits, because the new queues are not stored yet.
   - Undo: go back to the previous release. New announcements take the old path. The release has stored its queues in the database, and a DBOS process reads every stored queue of its application (`queue.go` `queuesToListen`). The worker's `ApplicationVersion` is the constant `"1"` in the previous release and stays `"1"` in this change, so the old worker takes the workflows already recorded, logs an error for each and leaves them `PENDING`. None is lost: the worker of the returning release takes them up when it starts. Until then their receivers do not run and the old gauge does not show them, so return to the release soon, and compare the number of `deliver-announcement` and `receive:*` workflows that are `PENDING` before and after.
6. **Drained**: every Pod and CronJob, `fan-api-candidate` included, runs the second release and no Job of an older one is running; the outbox has 0 rows; every durable has 0 pending and 0 unacknowledged messages; and every message in the stream `POISON` is resolved. A message goes there when its receiver failed for good, and is then acknowledged, so the durables show 0 although the work was not done. Then **cloud-provisioning** removes `event-consumer` and `series-image-consumer`.
   - Read in production on 2026-12-24 at 01:58 UTC (task 6.1): every running Pod and every CronJob had v1.194.0, since 2026-12-23 18:27 UTC, and no Job was running. The outbox had 0 rows. All 41 durables had 0 pending and 0 unacknowledged messages, and the newest message of any stream was from 2026-12-23 09:02 UTC, before the release. `POISON` was empty and had never held a message (last sequence number 0), so no work is left to do by hand. The 11 announcements made since the release and their 21 receivers were all `SUCCESS`.
7. **backend, third release**: removes the forwarder, the consumers, watermill, NATS and `NATS_URL`. Once it runs everywhere, a migration drops `watermill_events_outbox` and the rights of the role `series-image-consumer`.
   - Read in production on 2026-12-24 at 08:38 UTC (task 7.2): every Deployment and every CronJob had v1.195.0, no container had restarted, no warning was logged since the release, the outbox had 0 rows and no workflow needed an admin.
   - Read in production on 2026-12-25 (task 7.3): the migration was applied at 00:31:48 UTC, the table is gone and the role `series-image-consumer` holds no privilege. The first announcement after it (a changed Hype, 01:39:09 UTC) reached its receiver in 2.2 seconds; every workflow started since the migration succeeded.
8. **cloud-provisioning** removes `NATS_URL`, then the Stream and Consumer resources while their controller still runs (it clears their finalizers), then NATS, the controller and KEDA, then the alerts and the service account and database user of `series-image-consumer`.
   - ArgoCD leaves four things: the volume, both namespaces, and the custom resource definitions of KEDA and NACK (it never deletes a definition with an application). The two entries in `k8s/init/namespaces.yaml` are removed last, after the owner's approval: ArgoCD prunes a namespace whose entry is gone, and the reclaim policy of the volume is `Delete`, so the stored messages could not be brought back.
   - Read in production on 2026-12-25 at 01:56 UTC (task 8.1): no Stream or Consumer resource and no ConfigMap with `NATS_URL` was left, every Pod of `backend` had been replaced and was running, and NATS still held its 18 streams with 145 messages, because every resource had `preventDelete`. At 02:03 UTC (task 8.2): the applications `nats` and `keda` and all their Pods were gone, every other application was healthy, and no `HorizontalPodAutoscaler` or `ScaledObject` existed.
   - The alert Workflow Worker Not Reporting (decision 7) is the PromQL query `absent_over_time` over 10 minutes. Replayed on the data of 2026-12-11 to 12-25 it never opens; the longest gap was 5 minutes.
   - Read in production on 2026-12-25 at 05:41 UTC (task 8.5): the update deleted 17 resources and created 1. The four retired alerts and the service account, database user and rights of `series-image-consumer` are gone, and `Workflow Worker Not Reporting` exists.
   - Read in production on 2026-12-25 at 06:18 UTC (task 8.6, approved by the owner): the namespaces `nats` and `keda`, the volume with its disk, and the 12 custom resource definitions are gone, and every ArgoCD application is synced and healthy.
   - Read in production on 2026-12-25 at 04:01 UTC (task 8b.1): with v1.195.1 on every Deployment, `liverty-music-workflow-worker`, `liverty-music-series-image-processor` and `liverty-music-identity` each report `backend_goroutine_leak_count`, as the API servers do, all at 0. Every profile listener is bound to 127.0.0.1, and the alert policy selects the metric of all of them.

Database connections: 21 of 37 always on until step 6, then 18 (`event-consumer` 2 fewer, `series-image-consumer` 1 fewer).

## Risks / Trade-offs

- [A very large draw takes long to deliver: at 5 starts a second, 20,000 entries are handed out in 67 minutes and their 3 receivers on `deliveries` run in 3 hours and 20 minutes, so the undelivered alert opens for a backlog that is draining] → Accepted: production has had no lottery entry yet (the stream `LOTTERY_ENTRY` is at 0). Other announcements do not wait (decision 4). Before the first large sale, raise the CPU limit of `workflow-worker` to 1 and both start limits to 10, which halves these times, and measure again for 100,000 entries or more.
- [`enqueue_workflow` is a function of a library, and an upgrade may change it] → Its parameters are passed by name, and the integration tests of decision 2 run against the schema of the pinned version.
- [A release rolls every workload at once, and each holds two pools for minutes] → As today; the API servers retry. The change makes three releases, and the margin grows by 3 connections after step 6.
- [Deliveries take connections of the worker, which also runs payments] → The start limits of `announcements` and `deliveries` were set by measurement with payments running (decision 4).
- [The worker holds an original of up to 10 MiB and its variants in memory; its limit is 256 MiB] → The worker works on one image at a time (decision 5), and task 5.4 measured the peak: five originals of 10 MiB waiting at once, processed through the client, add 56 MiB. With the 73 MiB of 600 other runs that is about 130 MiB, so the limit stays.
- [Whoever takes over `series-image-processor` can still look up names in the cluster's DNS, which also resolves internet names, and could pass data out inside such lookups] → Accepted: the process holds no credential, so there is nothing to pass out but the images sent to it. Task 4.3 found every connection closed except the telemetry collector and DNS, including those to the cluster's nodes and the metadata server.
- [A product analytics outage leaves runs waiting for up to an hour between tries] → They have their own queue, which limits starts only.
