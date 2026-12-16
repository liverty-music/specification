## Context

See proposal.md - Why. What shapes the approach:

- `dbos.RunAsStep` is at-least-once. `dbos.RunAsTransaction` commits application writes and the step's checkpoint in one transaction, so it is exactly once. The worker passes DBOS the same `pgxpool.Pool` the repositories use (`internal/di/worker.go`), so this needs no `transaction_completion` table. It cannot be called inside a step.
- `rdb.TracedPool` already runs `Query`, `QueryRow` and `Exec` on a transaction bound to the context (`rdb/bound_tx.go`). DBOS v1.11.0 adds `dbos.PgxTx`, which returns the `pgx.Tx` of a DBOS transaction; v1.10.0 has no way to reach it.
- Postmark, the email provider, has no idempotency key. `GET /messages/outbound?metadata_<name>=<value>` finds sent messages by metadata; a field name holds 20 characters, a value 80, and messages are kept 45 days by default.
- Postmark documents no delay before a sent message is searchable. Measured on 2026-12-17 with five messages to its black hole domain: 11.9, 5.0, 3.0, 6.4 and 14.8 seconds; each was found with status `Sent` and the same `MessageID`.
- The event consumers retry 3 times from 500 ms, then move the message to the poison queue (`internal/infrastructure/messaging/router.go`). Workflow steps retry an Unavailable error up to 10,000 times, at most 1 hour apart.

## Goals / Non-Goals

**Goals:** one mechanism for each kind of effect, on every path that has it.

**Non-Goals:** making a push exactly once (it is outside the database and the device replaces it); link emails; the other workflow database writes, which the audit found safe to run twice.

## Decisions

### The Notification is stored in a DBOS transaction

`usecase.Flow` gains `Transaction`, the counterpart of `Step` for work that only writes the database. The infrastructure flow runs it with `dbos.RunAsTransaction` and binds `dbos.PgxTx(tx)` to the context, so `NotificationRepository.Create` is unchanged and usecases still do not import DBOS. It holds the same stop gate as `Step`.

`deliver-notification` and `deliver-reminder` become three steps: read and render (step), `Notification.Create` (transaction), push (step). The change is made under `Patched("record-notification")`.

Only `Query`, `QueryRow` and `Exec` join the bound transaction; `Begin` takes a connection of its own. A repository method that begins its own transaction must therefore not be called inside `Flow.Transaction`. Creating a Notification is a single insert. A test rolls the transaction back and checks that nothing is stored.

Alternative: a Notification id derived from the workflow with `ON CONFLICT DO NOTHING`. It changes what `Notification.Create` promises, and every later insert would need its own key; the transaction gives exactly once without either.

### Each notification email is recorded and reconciled

The mail adapter, the one place every email goes through, sends an email with a key `<Postmark tag>:<id>` (the id of the Order, LotteryEntry, ResaleEntry or ResaleListing; for a passkey change the User id, the change time in seconds and the kind, because a `PasskeyChange` carries no Passkey id):

1. `EmailDelivery.Claim(key)`. New: send.
2. Sent: return success.
3. Otherwise search Postmark for `metadata_delivery_key=<key>`. Found: `MarkSent`, success.
4. Not found and the attempt is recent (within 5 minutes): Unavailable, so the step is tried again.
5. Not found and older: `Reclaim`, then send.

After a successful send: `MarkSent`. The key goes into the message's `Metadata`. A search that fails is Unavailable. 5 minutes is 20 times the longest measured search delay.

A `Reclaim` that loses to another call (FailedPrecondition) is returned as Unavailable, so the step is tried again and then finds the delivery Sent.

The same path covers a killed worker, a timeout after Postmark accepted the message, and a 5xx answer. No admin has to check anything.

Alternatives: resend without asking (the duplicate we are removing); never resend an unrecorded email (it loses email); another provider with idempotency keys (their windows are 30 minutes to 24 hours, shorter than a workflow an admin resumes, so the record is still needed).

### Consumers start a workflow

The consumers of `ORDER.paid`, the lost lottery entry, the ended resale entry and the refunded listing start `send-order-confirmation`, `send-lottery-loss`, `send-resale-entry-ended` and `send-resale-sold`, each named by the record it is about, as `SendEventCancelled` already does. The workflow reads, sends and starts `deliver-notification`. The waiting in step 4 above is then a durable retry; in a consumer it would end in the poison queue.

### EmailDelivery replaces the email send times

`Order.confirmation_send_time`, `LotteryEntry.loss_email_send_time`, `ResaleEntry.ended_email_send_time` and `ResaleListing.sold_email_send_time` record the same fact as an EmailDelivery and are removed, with their `Due` and `Mark...Sent` methods. The cancellation, refund and passkey change emails never had such an attribute; now all seven work the same way. No client reads `confirmation_send_time` (no reference in `frontend`).

Alternative: keep the attributes and add EmailDelivery under them. Two records of one fact can disagree, and each email would have two rules for "already sent".

### Migration in two releases

`backend-migrations` applies a migration at merge, before the release moves the images.

1. Add `email_deliveries` (`key` primary key, `send_start_time`, `send_time`) and copy every non-null send time into it. Release.
2. After the release runs in production: copy again for emails sent in between (`ON CONFLICT DO NOTHING`), then drop the four columns. Release.

A rollback of the first release keeps the old code working, but the emails the new code sent are in `email_deliveries` only, not in the old columns: the old code sends one of them again if its announcement is delivered again. Announcements are redelivered only after a failure, so the release accepts this instead of writing both records. After the second release, there is no rollback to the old code.

### Preview and approval

- **Preview: no.** Only the workflow worker and the event consumers change behaviour, and neither has a preview. The release goes straight to production.
- **Approval before archive: yes.** The second migration drops columns, which rewrites stored data.

## Risks / Trade-offs

- [Postmark takes longer than 5 minutes to index a message] → a second email, the behaviour of today. Measured at under 15 seconds.
- [A run is resumed more than 45 days after an unrecorded send] → Postmark no longer has the message and it is sent again. Accepted.
- [The Postmark search is down while sending works] → an unrecorded email waits; new emails are unaffected.
- [A workflow already running a consumer's work at deploy] → the consumer's redelivery starts the workflow, and the backfilled EmailDelivery stops a second email.
