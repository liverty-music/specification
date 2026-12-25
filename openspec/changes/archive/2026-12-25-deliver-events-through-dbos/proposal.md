## Why

An announcement (the record that something happened to an entity, such as Order.Paid) goes through three systems before a receiver acts on it: an outbox table in PostgreSQL, NATS JetStream, and, for the receivers that start a workflow, DBOS. The database audit of 2026-12-22 found that each of the three fails in its own way, and that only DBOS keeps a failure, alerts an admin and lets the admin run it again. A receiver that fails for good in NATS leaves a log line and a message that nothing processes again. An event for product analytics counts as delivered before it is sent. The outbox lost rows without a trace when NATS was unreachable; that defect is fixed since `close-urgent-db-gaps`, but it came from joining two delivery systems, and the joint stays as long as both do. Production handles about 63 announcements a day, so nothing needs a separate broker.

## What Changes

- An announcement is recorded in the same transaction as the change it announces, as one DBOS workflow. The workflow worker takes it and starts one workflow for each receiver. The event model stays: the announcing behavior does not know its receivers, receivers do not know each other, and a new receiver is one new row in one table.
- Every receiver gets the same guarantees as a workflow: it is tried again after a passing failure, and a failure for good is kept, reported to an admin and can be run again.
- A receiver that records in product analytics ends only when product analytics has accepted the event. Today it ends when the event is in the memory of the process.
- Only the decoding of an uploaded image stays in a process of its own. That process gets no access to the database, the storage or any credential; today it can change every product table. The rest of the image processing runs in the workflow worker like every other receiver.
- When two images are uploaded for one Series, the older one no longer replaces the newer one when its processing ends later.
- The workflow worker runs under a service account of its own, no longer that of the fan API.
- The records of announcements, including the email address in User.Created, are kept 30 days like every workflow record, instead of 7 days.
- The event consumer process, the outbox table and its forwarder, NATS JetStream with its controller, and KEDA are removed. KEDA is removed because its only two uses scale on NATS queues.

No screen, fan action or RPC of an app changes, so no analytics event is added. The 14 events forwarded to product analytics keep their names and properties.

## Capabilities

### New Capabilities

- `components/infrastructure/backend/process/series-image-isolation`: what the process that decodes uploaded images can reach, and who can reach it.
- `components/infrastructure/backend/process/goroutine-leak-detection`: every long-running process counts its goroutines that are blocked for good, and admins are alerted when some stay. The consumers did this without a requirement, and the processes that replace them did not.

### Modified Capabilities

- `components/entity/series-image/replace-cover`, `components/usecase/series-image/process`: an older image never replaces a newer cover, and an image that does not become the cover is deleted with its files.
- `components/usecase/ticket-sale/discover-on-tracking`: a failed search for one performer no longer stops the search for the others, fans who start tracking at the same time pay one search, and a search that fails for the moment is tried 3 times.
- `components/usecase/artist/sync-artist-image`, `verify-mbid`: a failed run for an announced artist is tried again or reported as every delivery is, not 3 more times.
- `components/infrastructure/backend/process/event-delivery`: one receiver's failure does not hold up another; an event the running worker does not know waits for one that does; retries and reports follow the workflow rules; product analytics must accept an event before its receiver ends.
- `components/infrastructure/backend/process/durable-workflows`: there are no event consumers that start workflows.
- `components/infrastructure/backend/process/startup-dependencies`: the message broker is no longer a dependency.
- `components/infrastructure/backend/process/health-probes`: the message broker and the event consumer are gone.
- `components/infrastructure/backend/process/trace-propagation`: a receiver continues the trace the announcement carries, without a broker between them.
- `components/infrastructure/backend/process/structured-logging`, `database-credentials`, `identity-provider-credentials`: they name the processes that exist after the change.

## Impact

- **specification**: the proto package `rpc.backend.series_image.v1`; `docs/event-delivery-design.md` is rewritten.
- **backend**: `internal/infrastructure/messaging`, `internal/adapter/event`, `internal/infrastructure/workflow`, the PostHog client, `internal/di`, `cmd/worker`, `cmd/consumer`, a new process and image `series-image-processor`; migrations that grant the role of the worker, add a function and drop `watermill_events_outbox`. The watermill and NATS modules go.
- **cloud-provisioning**: `event-consumer`, `series-image-consumer`, both ScaledObjects, the namespaces `nats` and `keda`, a new Deployment and NetworkPolicy, the service account of the worker, the connection budget, the alert policies on NATS and the consumers, the runbooks.
- **Out of scope**, each a change of its own: resale and admission timing, one Event row per concert, least-privilege database roles, optimistic locking, and moving the decoding of `artist-hero-mirror` to the new process.
