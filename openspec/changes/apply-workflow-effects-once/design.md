## Context

See proposal.md - Why. What shapes the approach:

- `dbos.RunAsStep` is at-least-once. `dbos.RunAsTransaction` commits application writes and the step's checkpoint in one transaction, so it is exactly once. The worker passes DBOS the same `pgxpool.Pool` the repositories use (`internal/di/worker.go`), so this needs no `transaction_completion` table. It cannot be called inside a step.
- `rdb.TracedPool` already runs `Query`, `QueryRow` and `Exec` on a transaction bound to the context (`rdb/bound_tx.go`). DBOS v1.11.0 adds `dbos.PgxTx`, which returns the `pgx.Tx` of a DBOS transaction; v1.10.0 has no way to reach it.
- Postmark, the email provider, has no idempotency key. `GET /messages/outbound?metadata_<name>=<value>` finds sent messages by metadata; a field name holds 20 characters, a value 80, and messages are kept 45 days by default.
- Postmark documents no delay before a sent message is searchable. Measured on 2026-12-17 with five messages to its black hole domain: 11.9, 5.0, 3.0, 6.4 and 14.8 seconds; each was found with status `Sent` and the same `MessageID`.
- The event consumers retry 3 times from 500 ms, then move the message to the poison queue (`internal/infrastructure/messaging/router.go`). Workflow steps retry an Unavailable error up to 10,000 times, at most 1 hour apart.

## Goals / Non-Goals

**Goals:** one mechanism for each kind of effect, on every path that has it; every email this backend sends goes through the same one.

**Non-Goals:** emails Zitadel sends itself; the other workflow database writes, which the audit found safe to run twice.

## Decisions

### The Notification is stored in a DBOS transaction

`usecase.Flow` gains `Transaction`, the counterpart of `Step` for work that only writes the database. The infrastructure flow runs it with `dbos.RunAsTransaction` and binds `dbos.PgxTx(tx)` to the context, so `NotificationRepository.Create` is unchanged and usecases still do not import DBOS. It holds the same stop gate as `Step`.

`deliver-notification` and `deliver-reminder` become three steps: read and render (step), `Notification.Create` (transaction), push (step). The change is made under `Patched("record-notification")`.

Only `Query`, `QueryRow` and `Exec` join the bound transaction; `Begin` takes a connection of its own. A repository method that begins its own transaction must therefore not be called inside `Flow.Transaction`. Creating a Notification is a single insert. A test rolls the transaction back and checks that nothing is stored.

Alternative: a Notification id derived from the workflow with `ON CONFLICT DO NOTHING`. It changes what `Notification.Create` promises, and every later insert would need its own key; the transaction gives exactly once without either.

### A send is several steps of the workflow

`EmailDelivery.Send` is a usecase function over `usecase.Flow`, so every effect is its own checkpoint in the calling workflow. All eleven sends use it.

```mermaid
sequenceDiagram
    participant W as workflow
    participant DB as PostgreSQL<br/>(checkpoints, email_deliveries)
    participant M as Postmark
    W->>DB: step "read": the records the email is about
    rect rgb(238, 241, 246)
    Note over W,M: step "send"
    W->>DB: Claim(key)
    W->>M: POST, metadata delivery_key = key
    M-->>W: accepted
    end
    W->>DB: checkpoint "send"
    W->>DB: transaction "mark-sent": MarkSent + checkpoint
    Note over W,M: unconfirmed: timeout or 5xx, or a re-run of "send" finds its claim
    W->>W: durable sleep 5 minutes
    W->>M: step "find": search by delivery_key
    alt found
        W->>DB: transaction "mark-sent"
    else not found
        W->>DB: transaction "release": Release(key)
        Note over W,M: next "send" step
    end
```

- **Claim is inside step "send"**, not a transaction of its own. A step is at-least-once, and the claim is what tells a re-run that an earlier execution may already have reached Postmark. A claim checkpointed separately would let the re-run send again.
- **"send" returns "unconfirmed" as a value**, not as an Unavailable error, so the step's own retry never repeats the POST. Only the workflow decides to send again, after the search.
- **Waiting is a durable sleep** (`Flow.Recv` with a timeout, as `send-verification` does today), so it survives deploys and holds no worker. It doubles from 5 minutes to 1 hour. 5 minutes is 20 times the longest measured search delay.
- **The message is composed inside step "send"**, after the claim. A verification code or a passkey link is therefore never written to a DBOS checkpoint, and is issued only when the email is about to leave.
- **Writes after the send are transactions** (`Flow.Transaction`), exactly once with their checkpoint.
- Any other failure releases the delivery and ends the send with that failure. The link senders stop turning an Unavailable from Postmark into Internal, so they retry like the others.

### The delivery key is the workflow ID

| Send | Delivery key (workflow ID) | Same on a retry because |
|------|----------------------------|-------------------------|
| order confirmation, lottery loss, resale entry ended, sold | `send-<kind>:<record id>` | the record id is fixed |
| cancellation, refund | `notify-event-cancelled:<order id>`, `notify-order-refunded:<order id>` | the Order id is fixed |
| passkey change, verification | `<workflow>:<announcement id>` | a redelivered message keeps its id |
| resend verification, passkey registration link | `<workflow>:<request id>` | the request id is fixed when the workflow starts |
| organizer sign-in links | `send-sign-in-links:<request id>` | the same |

DBOS keeps a workflow ID across every retry and recovery, so the key never changes under a running send, and a new request is a new workflow and a new email. `Flow` gains `ID()`; the workflow passes it to `EmailDelivery.Send`. The longest ID is 63 characters, inside Postmark's 80; a test fails if a sending workflow's ID can exceed it.

No admin has to check anything.

Alternatives: a key built from the email's content (`<tag>:<record id>`), which needs a rule per kind and cannot name a resent link; resend without asking (the duplicate we are removing); never resend an unrecorded email (it loses email); another provider with idempotency keys (their windows are 30 minutes to 24 hours, shorter than a workflow an admin resumes, so the record is still needed).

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

### EmailDelivery replaces the email send times

`Order.confirmation_send_time`, `LotteryEntry.loss_email_send_time`, `ResaleEntry.ended_email_send_time` and `ResaleListing.sold_email_send_time` record the same fact as an EmailDelivery and are removed, with their `Due` and `Mark...Sent` methods. The cancellation, refund and passkey change emails never had such an attribute; now all seven work the same way. No client reads `confirmation_send_time` (no reference in `frontend`).

Alternative: keep the attributes and add EmailDelivery under them. Two records of one fact can disagree, and each email would have two rules for "already sent".

### Migration in two releases

`backend-migrations` applies a migration at merge, before the release moves the images.

1. Add `email_deliveries` (`key` primary key, `send_time`) and copy every non-null send time into it under the new workflow IDs (`send-order-confirmation:<order id>` and so on). Release.
2. After the release runs in production: copy again for emails sent in between (`ON CONFLICT DO NOTHING`), then drop the four columns. Release.

A rollback of the first release keeps the old code working, but the emails the new code sent are in `email_deliveries` only, not in the old columns: the old code sends one of them again if its announcement is delivered again. Announcements are redelivered only after a failure, so the release accepts this instead of writing both records. After the second release, there is no rollback to the old code.

### Preview and approval

- **Preview: no.** Only the workflow worker and the event consumers change behaviour, and neither has a preview. The release goes straight to production.
- **Approval before archive: yes.** The second migration drops columns, which rewrites stored data.

## Risks / Trade-offs

**Sending an email once is not guaranteed.** Postmark has no idempotency key and its search accepts no header, only one `metadata_` field, so "was it sent" is answered by a search that lags behind acceptance by an undocumented time. The owner keeps Postmark and accepts the rare second email (2026-12-17). A provider with an idempotency key (Resend keeps one for 24 hours) was considered for this.

- [Postmark takes longer than 5 minutes to index a message] → a second email, the behaviour of today. Measured at under 15 seconds.
- [A run is resumed more than 45 days after an unrecorded send] → Postmark no longer has the message and it is sent again. Accepted.
- [The Postmark search is down while sending works] → an unrecorded email waits; new emails are unaffected.
- [Postmark refuses or times out] → the same email is tried again 5 minutes later, not at once. A verification email that fails 4 times is given up after about 35 minutes instead of 3.
- [A workflow already running a consumer's work at deploy] → the consumer's redelivery starts the workflow, and the backfilled EmailDelivery stops a second email.
