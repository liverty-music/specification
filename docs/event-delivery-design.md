# Event Delivery Design

How the backend announces that something happened to an entity and how each reaction to it runs, without losing or repeating either. This is a design reference for people and coding agents who add an event or a reaction, or change how one is delivered.

The design was implemented by the OpenSpec change `deliver-events-through-dbos`, whose design.md holds the alternatives and measurements in full. The behavior the backend must keep is in the living spec `components/infrastructure/backend/process/event-delivery`. Facts about DBOS were checked against DBOS Transact Go v1.11.0.

## Terms

| Term | Meaning |
|---|---|
| **Announcement** | The record that something happened to an entity (`ORDER.paid`), made in the transaction of the change |
| **Receiver** | One named reaction to one or more events (`send-order-confirmation` reacts to `ORDER.paid`) |
| **Delivery** | One receiver handling one announcement |
| **Workflow worker** | The one backend process that runs DBOS workflows (`cmd/worker`) |

## The rules

1. **An announcement is recorded in the transaction that commits its fact.** Both are stored, or neither is.
2. **No change, no announcement.** A behavior that finds its change already made writes nothing, so a retried call or a step that runs again announces nothing a second time.
3. **The entity behavior announces, not the usecase.** Its name and its Go doc tell the usecase what it announces.
4. **The payload is the changed entity, as its `entity/v1` proto message in binary.** Entities of one type that one behavior changed together go in a list message of that type.
5. **An announcement gets one id (UUIDv7) when it is recorded.** Every delivery of it, to every receiver and on every try, carries that id.
6. **A receiver treats an id it has seen as done.** Delivery is at least once, so the receiver names its own guard against a repeat.
7. **Each receiver runs on its own.** A receiver that fails or waits holds up no other receiver.

## How an announcement reaches its receivers

The repository method that stores the change records one workflow. The workflow worker then starts one workflow for each receiver of the event.

```mermaid
sequenceDiagram
    participant R as Repository method
    participant DB as PostgreSQL
    participant W as Workflow worker
    R->>DB: BEGIN, store the change
    R->>DB: app.record_announcements(...)
    R->>DB: COMMIT (change and workflow, or neither)
    W->>DB: take deliver-announcement:<announcement id>
    W->>W: read the receivers of the event
    loop each receiver
        W->>DB: start receive:<receiver>:<announcement id>
    end
    W->>DB: take each receive: workflow and run it
```

| Part | Responsibility | Tested by |
|---|---|---|
| Repository method | Stores the change and announces it, together | A database test: the change and the announcement exist, or neither |
| `app.record_announcements` | Is the only way to announce | Grant tests by role, and a test that its names equal the Go constants |
| `deliver-announcement` | Starts every receiver of the event once | A table test over all events, and a stop between two receivers |
| Receiver | One reaction | Its usecase test |

### Recording: one SQL function

`messaging.Announcer` calls `app.record_announcements` on the caller's `pgx.Tx`. The function inserts one `deliver-announcement` workflow for each announcement with DBOS's `dbos.enqueue_workflow`, DBOS's documented way to register a workflow inside the transaction that stores a change.

The function is `SECURITY DEFINER`, so a process needs only `EXECUTE` on it to announce, and no privilege on schema `dbos`. The workflow name, its queue, its id prefix, its deadline of 7 days and the application are fixed inside the function.

No process gets more on `dbos` than it needs, because whoever may write there can start any workflow, refunds included. Of the processes, only the workflow worker holds privileges there. Every other process that starts a workflow calls `app.start_<workflow>`, a `SECURITY DEFINER` function that can start that one workflow only, and holds `EXECUTE` on the functions of the workflows it starts and no others. `fan-api` and `admin-console-api` also wait for results, which they read through `app.read_workflow_result`.

### Delivering: one table of receivers

The table is `receivers` in `internal/di/receivers.go`. A row holds the receiver's name, its subjects, its queue and what it runs, so a receiver without code cannot be declared. Only the workflow worker reads it.

- **Adding** a receiver is one row. Announcements made before the new worker runs do not reach it.
- **Removing** a receiver takes two releases: first the row loses its subjects and keeps its handler, then, when no run of it is left, the row goes.
- **An event the worker does not know** (an API server of a newer release announced it) makes `deliver-announcement` fail with Unavailable, so it is tried again until a worker that knows the event runs.

A receiver that starts a further workflow names it after the business key (`issue:<order>`), because RPCs wait on those ids and other paths start the same workflows.

### Running: steps of a receiver

A step that writes the database calls no other service, so the shape of a receiver follows from what it does.

| Receiver | Steps |
|---|---|
| Starts a workflow, or records in PostHog | That one call (`usecase.ReceiveInStep`) |
| Writes only PostgreSQL | One transaction step (`usecase.ReceiveInTransaction`) |
| Calls another service and stores the answer | A workflow of its own: one step asks, one transaction step stores, so an answered call is not made again |

A PostHog receiver waits for PostHog to accept the event before it ends, so an event that was not sent is not recorded as delivered.

### Queues: limits on how many start

A queue limits how many runs start, not how many are under way, because a run may wait an hour for its next try.

| Queue | Receivers it serves | Why it is its own queue |
|---|---|---|
| `announcements` | `deliver-announcement` | Waiting receivers must not hold up the hand-out of new announcements |
| `deliveries` | Those that start a workflow or write PostgreSQL | |
| `analytics` | The `track-*` receivers | A PostHog outage delays only them |
| `artist-lookup` | Those that ask Wikidata or fanart.tv | Limit of that service |
| `ticket-sale-search` | The paid ticket sale searches | Limit of Gemini, one run at a time for each Artist |
| `series-image` | `process-series-image` | Image processing |

The limits and how they were measured are constants in `internal/usecase/announcement_delivery.go`.

The priority of a delivery is the position of its announcement in the list it was recorded with, and DBOS starts the lowest first. An announcement made alone has position 1, so a paid Order does not wait behind the 20,000 results of a draw.

## Failures and what an admin sees

A delivery that fails with Unavailable or DeadlineExceeded is tried again, first after 1 second and then at doubling intervals of at most 1 hour, for at most 7 days (1 hour for the processing of a SeriesImage, whose cover a member waits for). Any other failure, or one that outlasts that time, is reported.

| Alert | It opens when |
|---|---|
| **Workflow Needs Admin** | A delivery failed for good; the receiver is in the workflow's name, and runbook `workflow-needs-admin.md` in cloud-provisioning resumes it |
| **Announcement Not Delivered** | A `deliver-announcement` or `receive:*` workflow has been held up for 10 minutes (gauge `event_delivery.oldest_undelivered_age_seconds`) |
| **Workflow Worker Not Reporting** | The gauge has been absent for 10 minutes |

A queue that is delivering a long list at its own pace does not count as held up, however long the last announcement waits.

## Announcements and requests

- **Announcement**: a stored fact that any number of receivers react to. Work that follows a stored change is started by a receiver of that change's announcement.
- **Request**: one receiver must do one piece of work with no stored change behind it. It is not announced. The requester starts the receiver's workflow (`usecase.Workflows`), named after the business key, so a repeated request starts nothing new.

## Names

One name follows an event from the spec to the receiver (OpenSpec change `align-event-names-with-entities`):

- **Event** (spec): `<Entity>.<What>`. What is the state the entity entered (`Order.Paid`, `LotteryEntry.Won`) or, otherwise, what happened to it in the past tense (`Follow.Created`, `TicketJourney.StatusChanged`). A requirement says "announce the entry as won (LotteryEntry.Won)".
- **Subject**: `<ENTITY>.<what>` (`LOTTERY_ENTRY.won`, `FOLLOW.hype_changed`), always two tokens.
- **Go constant**: `Subject<Entity><What>` (`SubjectLotteryEntryWon`).
- **PostHog event** forwarded from a domain event: the subject in lower case (`lottery_entry.won`).
- **Split by state** only where receivers react to the states differently (LotteryEntry, ResaleEntry). A receiver of several states lists their subjects in its row and tells the state from the subject. When every receiver treats every state the same, one `StatusChanged` event carries the state (TicketJourney).

## The entity behavior contract

The usecase must know what a behavior announces without knowing how announcements are delivered. The name and the Go doc carry it, as they carry the rest of the contract; the return value does not change.

```go
// RevertWin makes a Won entry whose Order is Pending Lost, and its Order Void
// ...
//
// # Announces
//
// LOTTERY_ENTRY.lost with the entry as it is after the change, Lost with
// the given lost reason, together with the change. Nothing when
// the entry was already Lost.
RevertWin(ctx context.Context, id LotteryEntryID, reason LotteryEntryLostReason) error
```

- **Name**: a domain verb (`RevertWin`), never a suffix such as `AndPublish`. The announcement is a consequence of the fact.
- **Go doc**: an `# Announces` section next to `# Possible errors`: the subject, the entity in the payload, and when nothing is announced. "In the same transaction" is always true.
- **Spec**: the entity behavior's scenario names the announcement ("THEN the entry is Lost and the lottery result is announced"). Usecase specs do not announce.
- **Checks**: a comment proves nothing, so each announcing behavior has a repository test that the announcement is recorded when the state changes and not when it does not.

Rejected:

- **An event type returned by the behavior** (`RevertWin(...) (LotteryEntryDrawn, error)`): a second definition of the entity that the entity and usecase layers must know only to announce.
- **The usecase builds the event and passes it in**: it would build the event before knowing whether anything changed, and could pass one that disagrees with the change.
- **The DDD aggregate** (load the entity, call a method that changes it and records the event on the struct, save both): the guard of each change would move from the SQL condition (`WHERE state = 'won'`) to memory and need a version column for concurrent writers; set-based operations such as recording a draw for 1,000,000 entries cannot load their entities; and the usecase would make three calls for one atomic piece of work. Entities keep their pure methods with receivers for rules that need no I/O (`Checkout.StatusAt`, `ResaleListing.Fee`).

## The payload

- **The entity's own proto message.** `entity/v1` is the service-wide definition of each entity in the ubiquitous language, independent of any screen or transport, so it is also the event's schema. `buf breaking` checks its wire compatibility in CI.
- **A field is left out of an announcement only for personal data** (below), never because no screen reads it.
- **A fact that is not entity state is either made entity state or read by id.** Why an entry lost is shown to the fan in the loss email, so it is an attribute of LotteryEntry. The sale, the stock and the count are read by id.
- **Encoding**: binary protobuf, base64 inside the JSON input of the workflow. Measured for one LotteryEntry on 2026-10-28 (Go 1.25, protobuf-go): 156 B in binary and 309 B in protojson; marshal 0.51 µs and 4.6 µs; unmarshal 0.88 µs and 6.1 µs.
- **Conversion** lives in `internal/adapter/pb`, which RPC handlers and the announcements both use. The infrastructure layer does not import the adapter layer (depguard enforces it): a repository announces the entity itself, and `messaging.Announcer` encodes it through the `messaging.Encoder` interface, which `pb.AnnouncementEncoder` implements and `internal/di` wires. `rdb`'s generic `announce` helpers accept only the entity types the encoder maps.

The input of both workflows is the announcement: id, subject, time, `about` (the id of the entity, when the payload does not name it), trace context, position in its list, and the payload. Each receiver records its handling in the trace the announcement carries.

### Personal data

- An announcement may carry an email address. It never carries the full name or phone number a fan gives for the ticket face (`users.full_name`, `users.phone_number`), the User's display name (`users.display_name`), or a PushSubscription's push address and keys.
- A workflow record stays in the product database for 30 days after it succeeded, or until an admin resolves it. That is how long an email address in `USER.created` is kept.

## Why this form

| Form | Why not |
|---|---|
| Publish after the commit, in a second call | A failure or a crash between the two loses the event |
| One workflow that stores the change and runs every reaction as a step | The code that makes an Order Paid would have to know every reaction to it, and changes made by a plain RPC would have to become workflows |
| One workflow for each receiver, recorded in the transaction of the change | Every API server needs the table of receivers, which differs between processes during a release, and a draw writes four times as many rows while it holds its locks |
| `dbos.WithEnqueueTransaction` | Documented only for code outside a workflow, and many announcements are made in workflow steps |

## Scale: a draw with 20,000 entries

Recording 20,000 announcements in one transaction took 2 to 5 seconds (measured on a laptop with production's limits, task 5.5). The cost that grows is delivery: at the current limits the queues take hours to hand out and run them. Before the first large sale, raise the CPU limit of the workflow worker and the start limits of `announcements` and `deliveries`, and measure again (design.md of `deliver-events-through-dbos`, "Risks / Trade-offs").

## Sources

- DBOS: [Transactional outbox example](https://docs.dbos.dev/python/examples/outbox), [Transaction tutorial (Go)](https://docs.dbos.dev/golang/tutorials/transaction-tutorial); DBOS Transact Go v1.11.0 source.
