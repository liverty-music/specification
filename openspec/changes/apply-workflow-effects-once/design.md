## Context

See proposal.md - Why. What shapes the approach:

- `dbos.RunAsStep` is at-least-once. `dbos.RunAsTransaction` commits application writes and the step's checkpoint in one transaction, so it is exactly once. The worker passes DBOS the same `pgxpool.Pool` the repositories use (`internal/di/worker.go`), so this needs no `transaction_completion` table. It cannot be called inside a step.
- `rdb.TracedPool` already runs `Query`, `QueryRow` and `Exec` on a transaction bound to the context (`rdb/bound_tx.go`). DBOS v1.11.0 adds `dbos.PgxTx`, which returns the `pgx.Tx` of a DBOS transaction; v1.10.0 has no way to reach it.
- Postmark, the email provider, has no idempotency key. `GET /messages/outbound?metadata_<name>=<value>` finds sent messages by metadata; a field name holds 20 characters, a value 80, and messages are kept 45 days by default.
- Postmark documents no delay before a sent message is searchable. Measured on 2026-12-17 with five messages to its black hole domain: 11.9, 5.0, 3.0, 6.4 and 14.8 seconds; each was found with status `Sent` and the same `MessageID`.
- The event consumers retry 3 times from 500 ms, then move the message to the poison queue (`internal/infrastructure/messaging/router.go`). Other workflow steps retry an Unavailable error up to 10,000 times, at most 1 hour apart.

## Goals / Non-Goals

**Goals:** one mechanism for each kind of effect, on every path that has it; every email this backend sends goes through the same one.

**Non-Goals:** emails Zitadel sends itself; the other workflow database writes, which the audit found safe to run twice.

## Decisions

### The Notification is stored in a DBOS transaction

`usecase.Flow` gains `Transaction`, the counterpart of `Step` for work that only writes the database. The infrastructure flow runs it with `dbos.RunAsTransaction` and binds `dbos.PgxTx(tx)` to the context, so `NotificationRepository.Create` is unchanged and usecases still do not import DBOS. It holds the same stop gate as `Step`.

`deliver-notification` and `deliver-reminder` become three steps: read and render (step), `Notification.Create` (transaction), push (step). The change is made under `Patched("record-notification")`.

Only `Query`, `QueryRow` and `Exec` join the bound transaction; `Begin` takes a connection of its own. A repository method that begins its own transaction must therefore not be called inside `Flow.Transaction`. Creating a Notification is a single insert. A test rolls the transaction back and checks that nothing is stored.

Alternative: a Notification id derived from the workflow with `ON CONFLICT DO NOTHING`. It changes what `Notification.Create` promises, and every later insert would need its own key; the transaction gives exactly once without either.

### A send is one step that asks before it sends

`EmailDelivery.Send` is a usecase function over `usecase.Flow`. All eleven sends use it.

```mermaid
sequenceDiagram
    participant W as workflow
    participant DB as DBOS checkpoints
    participant M as Postmark
    W->>DB: step "read" output: what the email is about
    loop until accepted
        rect rgb(238, 241, 246)
        Note over W,M: step "send"
        W->>M: search: metadata_delivery_key = key
        alt found
            M-->>W: MessageID
        else not found
            W->>M: POST, metadata delivery_key = key
            M-->>W: MessageID, or no answer
        end
        end
        W->>DB: step "send" output: MessageID, or "unconfirmed"
        Note over W: unconfirmed: durable sleep, 5 minutes doubling to 1 hour
    end
```

| Step | Output kept by DBOS | Notes |
|------|---------------------|-------|
| `read` | the ids and fields the email is composed from, the recipient's address and language | personal data, kept until `delete-old-workflows` deletes the run |
| `send` | `{message_id}`, or `{unconfirmed}`; a refusal is kept as the step's error | never the composed email, a verification code or a link |
| durable sleep | the wake time | |

- **Search and POST are in one step.** A step's recorded output is replayed, not run again, on recovery. A search in an earlier step would replay "not found" and the POST would run again. The search changes nothing, so the step still has one effect.
- **The step writes nothing to our database.** The checkpoint is the record that the email was accepted, and Postmark answers whether an unrecorded one was. An earlier version kept an `email_deliveries` table with a claim written inside the step and a "mark sent" transaction after it; both duplicated these two.
- **A re-run waits 1 minute before it searches**, because the search lags behind acceptance (measured: up to 15 seconds). The step knows it is a re-run from its own workflow's `Attempts`, which DBOS raises each time it claims the run again. It counts the whole run, so after a restart during `read` the first `send` waits too, which costs a minute. A resume or `Fork` by an admin starts from zero, so no wait happens then; an admin acts long after the search has caught up. The search itself never depends on it.
- **The step does not retry** (`WithStepMaxRetries` unset). An unknown outcome is returned as a value and only the workflow decides to run another `send` step, after a durable sleep.
- The message is composed inside the step, after the search, so a code or a link is issued only when the email is about to leave. The link senders stop turning an Unavailable from Postmark into Internal.

### The delivery key is a business key passed to the workflow

| Send | Delivery key |
|------|--------------|
| order confirmation, cancellation, refund | `order-confirmation:<order id>`, `cancellation:<order id>`, `refund:<order id>` |
| lottery loss, resale entry ended, sold | `loss:<entry id>`, `resale-ended:<entry id>`, `sold:<listing id>` |
| passkey change, verification | `<kind>:<announcement id>` |
| resend verification, passkey registration link, organizer sign-in links | `<kind>:<request id>` |

Whoever starts the workflow puts the key in its input. For an email with no record or announcement behind it, the usecase that accepts the request (`ReissueEmailVerification`, `SendPasskeyRecoveryLink`, `SendSignInLinks`) generates a new request id for each accepted request, never one derived from the user or the address. It is not the workflow ID: `Fork`, which an admin uses to run a failed run again, gives the new run a new workflow ID and the same input, so a key taken from the ID would not find the email the first run sent. The longest key is under Postmark's 80 characters; a test fails if one can exceed it.

### A push is collapsed, not made exactly once

A push service has no way to ask whether a message was sent, so a key of our own cannot prevent a second request. Two things make the repeat invisible:

- The stored Notification gives both requests the same `tag` and `notification_id`; the service worker shows the message with that tag, and the device replaces the one shown.
- The request carries the Web Push `Topic` header (RFC 8030 section 5.4) derived from the tag (at most 32 base64url characters), so the push service keeps only one undelivered message while the device is offline.

A fan who already dismissed the first sees the repeat again.

### Every sending path is a workflow

- The consumers of `ORDER.paid`, the lost lottery entry, the ended resale entry and the refunded listing start `send-order-confirmation`, `send-lottery-loss`, `send-resale-entry-ended` and `send-resale-sold`, named by the record, as `SendEventCancelled` already does.
- The organizer sign-in links, sent today by a goroutine of the RPC, are sent by `send-sign-in-links`. The RPC starts it for every accepted request, whether or not the address owns an Organizer, so the answer and its timing still tell nothing.
- `send-verification` keeps its limit of 4 sends; its own 1-minute loop is replaced by the waits of `EmailDelivery.Send`.

### A temporary failure is redelivered, for every consumer

A consumer's work is now to start a workflow, and it can still fail: the router retries 3 times within 4 seconds and then moves the message to the poison queue, which alerts (`alert-poison-queue-message`) but is not replayed, so the email of a database outage is never sent. The router, not each consumer, turns an `Unavailable` or `DeadlineExceeded` failure into a redelivery after 1 minute (`eventmsg.RedeliverLater`); the three consumers that do this themselves drop their branches. The workflow client maps a database connection failure to `Unavailable` (today `Internal`, `internal/infrastructure/workflow`). Consumers already have `maxDeliver: -1`, and the entity streams keep messages 7 days.

The rule reaches consumers that send no email too: each is already redelivered on failure and must be safe to run again, and one that calls a paid API directly would now repeat it each minute of an outage (checked in task 2.9).

Whether an accepted email reached the recipient is not part of this change; it is tracked as its own issue.

### The email send times are removed

`Order.confirmation_send_time`, `LotteryEntry.loss_email_send_time`, `ResaleEntry.ended_email_send_time` and `ResaleListing.sold_email_send_time` record what the workflow's checkpoint now records, and are removed with their `Due` and `Mark...Sent` methods. No client reads `confirmation_send_time` (no reference in `frontend`).

### Migration in two releases

1. The new code stops writing the four send times. The four `read` steps still skip a record whose send time is set, so an announcement in flight at the deploy sends no second email. No migration. This check is transitional and gone before the change is archived, so it is in no spec; task 2.6 names its tests.
2. After that release runs in production: remove the check, the methods and the four columns. Release.

A rollback of the first release sends an email again only if its announcement is redelivered, which happens only after a failure; accepted. After the second release there is no rollback to the old code.

### Preview and approval

- **Preview: no.** Only the workflow worker and the event consumers change behaviour, and neither has a preview. The release goes straight to production.
- **Approval before archive: yes.** The second migration drops columns, which rewrites stored data.

## Risks / Trade-offs

**Sending an email once is not guaranteed.** Postmark has no idempotency key, so "was it sent" is answered by a search that lags behind acceptance by an undocumented time. Checking and then sending also does not stop two executions of one workflow that run at the same moment ([dbos-transact-py#818](https://github.com/dbos-inc/dbos-transact-py/issues/818)). The owner keeps Postmark and accepts the rare second email (2026-12-17). Neither DBOS's documentation nor its examples give a pattern for an API without idempotency keys (searched 2026-12-17).

- [Postmark takes longer than the wait to index a message] → a second email, the behaviour of today. Measured at under 15 seconds, against a wait of 1 minute after a restart and 5 minutes after an unknown outcome.
- [An admin resumes or forks a run within seconds of an unrecorded send] → no wait, so a second email is possible. Accepted: it needs an admin to act within 15 seconds.
- [A run is executed again more than 45 days after an unrecorded send] → sent again. Accepted.
- [The Postmark search is down] → sends wait until it answers.
- [Postmark times out or is unavailable] → the same email is tried again 5 minutes later; a refusal ends the send. A verification email that fails 4 times is given up after about 75 minutes (waits of 5, 10, 20 and 40) instead of 3.
- [Personal data in the `read` output] → it is in the same database as the records it comes from, and goes when the run is deleted.
