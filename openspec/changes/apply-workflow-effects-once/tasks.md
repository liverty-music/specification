## 1. backend: DBOS v1.11.0 and the Notification transaction

- [ ] 1.1 Upgrade `dbos-transact-golang` to v1.11.0 with the Atlas migration its `migrate --print-migrations` adds, if any (AGENTS.md "Durable workflows"); verify `TestDBOSMigrationsMatchModule` and the `workflow` tests pass
- [ ] 1.2 Add `Flow.Transaction` and its inline test runner; implement it with `dbos.RunAsTransaction` and the bound `pgx.Tx`, behind the stop gate; verify a test where the worker stops after the insert and before the checkpoint stores one row, and one where the function fails stores none, both failing without the implementation
- [ ] 1.3 Split `deliver-notification` and `deliver-reminder` into read, record (transaction) and push under `Patched("record-notification")`; verify the usecase tests cover the scenario "Worker killed after the Notification was stored" and the old path still replays

## 2. backend: EmailDelivery and the send paths

- [ ] 2.1 Add the `email_deliveries` table with the backfill of the four send times keyed by the new workflow IDs, the `EmailDelivery` entity and `Claim`, `Release`, `MarkSent`; verify one contract test per scenario of `components/entity/email-delivery/**`
- [ ] 2.2 Implement `SendOnce` in the mail adapter's one send method (delivery key, compose function, `delivery_key` metadata, search); verify adapter tests for every scenario of `email-delivery/send-once` against a fake Postmark server, "Stopped before the send was recorded" failing without the change
- [ ] 2.3 Add `Flow.ID()` and pass it as the delivery key through all eleven sends, composing codes and links inside `SendOnce`; verify every send behavior's "Called again with the same delivery key" scenario and a test that fails when a sending workflow's ID can exceed 80 characters
- [ ] 2.4 Replace the four consumer sends with the workflows `send-order-confirmation`, `send-lottery-loss`, `send-resale-entry-ended` and `send-resale-sold`, registered in `cmd/worker`; verify the usecase tests of the four `send-*` specs, including "Mail unavailable for an hour"
- [ ] 2.5 Send the organizer sign-in links in the `send-sign-in-links` workflow and make `send-verification` wait 2 minutes between tries; verify the usecase scenarios of `user/create`, `organizer/send-sign-in-links`, `send-passkey-recovery-link` and `reissue-email-verification`
- [ ] 2.6 Pass the grouping tag to `PushSubscription.Send` and set the Web Push `Topic` header from it; verify the "Same tag, same topic" scenario on the request headers
- [ ] 2.7 Remove the reads and writes of the four send times and their `Due` and `Mark...Sent` methods (the columns stay); verify no reference is left outside the migrations and `schema.sql`
- [ ] 2.8 Release, and verify in production: the migration is applied, the worker logs `DBOS launched`, `email_deliveries` holds the backfilled rows, and no error logs of the send workflows

## 3. specification: the wire field

- [ ] 3.1 After 2.8, reserve field 13 of `entity.v1.Order` in place of `confirmation_send_time`, and release the proto; verify BSR generation succeeds

## 4. backend: drop the columns

- [ ] 4.1 Bump the generated types, copy the send times once more and drop the four columns; verify `make lint-schema` and the migration tests
- [ ] 4.2 Release, and verify in production: the migration is applied and no error names a dropped column

## 5. specification: main spec Purposes

- [ ] 5.1 Remove the email send time rows from the `order`, `lottery-entry`, `resale-entry` and `resale-listing` Purposes, the Due and Mark calls from the four `send-*` sequence diagrams, and "Whether the email is due ... are the caller's" from the send behavior Purposes; verify `openspec validate --specs --strict` passes
