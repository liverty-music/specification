## Why

An announcement (the record that something happened to an entity, such as Order.Paid) goes through three systems before a receiver acts on it: an outbox table in PostgreSQL, NATS JetStream, and, for the receivers that start a workflow, DBOS. The database audit of 2026-12-22 found that each of the three fails in its own way, and that only DBOS keeps a failure, alerts an admin and lets the admin run it again. A receiver that fails for good in NATS leaves a log line and a message that nothing processes again. An event for product analytics counts as delivered before it is sent. The outbox lost rows without a trace when NATS was unreachable; that defect is fixed since `close-urgent-db-gaps`, but it came from joining two delivery systems, and the joint stays as long as both do. Production handles about 63 announcements a day, so nothing needs a separate broker.

## What Changes

- An announcement is recorded in the same transaction as the change it announces, as one DBOS workflow for each receiver. The event model stays: the announcing behavior does not know its receivers, receivers do not know each other, and a new receiver is one new row in one table.
- Every receiver gets the same guarantees as a workflow: it is tried again after a passing failure, and a failure for good is kept, reported to an admin and can be run again.
- A receiver that records in product analytics ends only when product analytics has accepted the event. Today it ends when the event is in the memory of the process.
- Series image processing stays in its own process, because it decodes files that people upload. That process runs its own workflows and is always on, instead of being started by a queue length.
- The records of announcements, including the email address in User.Created, are kept 30 days like every workflow record, instead of 7 days.
- The event consumer process, the outbox table and its forwarder, NATS JetStream with its controller, and KEDA are removed. KEDA is removed because its only two uses scale on NATS queues.

No screen, fan action or RPC changes, so no analytics event is added. The 14 events forwarded to product analytics keep their names and properties.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/backend/process/event-delivery`: an announcement is recorded once per receiver; one receiver's failure does not hold up another; retries and reports follow the workflow rules; product analytics must accept an event before its receiver ends; every receiver has code before the process starts.
- `components/infrastructure/backend/process/durable-workflows`: the series image process also runs workflows, its own only.
- `components/infrastructure/backend/process/startup-dependencies`: the message broker is no longer a dependency.
- `components/infrastructure/backend/process/health-probes`: the message broker and the event consumer are gone.
- `components/infrastructure/backend/process/trace-propagation`: a receiver continues the trace the announcement carries, without a broker between them.
- `components/infrastructure/backend/process/structured-logging`, `database-credentials`, `identity-provider-credentials`: they name the processes that exist after the change.

## Impact

- **backend**: `internal/infrastructure/messaging`, `internal/adapter/event`, `internal/infrastructure/workflow`, the PostHog client, `internal/di`, `cmd/worker`, `cmd/consumer`, one migration that adds a function and one that drops `watermill_events_outbox`. The watermill and NATS modules go.
- **cloud-provisioning**: `event-consumer`, both ScaledObjects, the namespaces `nats` and `keda`, the settings and connection budget of `series-image-consumer`, the alert policies on NATS and the event consumer, the runbooks.
- **specification**: `docs/event-delivery-design.md` is rewritten.
- **Out of scope**, each a change of its own: resale and admission timing, one Event row per concert, least-privilege database roles, optimistic locking.
