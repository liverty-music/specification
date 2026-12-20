Every fix comes with a test that fails without it and passes with it.

Tasks 1.5, 1.6, 1.8, 3.1 to 3.5 and 4.3 change the steps of a workflow. Each puts the change under `Patched`, with a test that a run recorded on the old path replays. An old path keeps every method and column it calls until 6.1 removes it, so release 1 removes nothing an old path uses.

## 1. backend: temporary failures and recorded successes (release 1)

- [x] 1.1 Card authorization (`stripe_card_authorization.go`): 429, 503, 409 are `Unavailable`
- [x] 1.2 Stripe reads (transfers, refunds, reversals, disputes): 500, 502, 504 are `Unavailable` or `DeadlineExceeded`; money writes stay `Internal`
- [x] 1.3 Verification and passkey link senders keep the mail service's code; Zitadel adapters map unreachable and rate limit to `Unavailable`
- [x] 1.4 Web Push sender and Google Places map 429, 5xx, network and timeout to retried codes; a `ResourceExhausted` of `SearchPlaces` fails the `create-from-discovered` step as `Unavailable`
- [x] 1.5 `send-verification`: replace the `return false, nil` loop with the step's retry, 4 tries; the worker fails to start outside local without verification settings
- [x] 1.6 `release-due-settlements`: one step per Settlement with 3 tries, failures returned at the end; a failed `PayoutAccount.GetStatus` fails that Settlement
- [x] 1.7 Concert search: a failed Organizer check does not search; a failed start of create-from-discovered, status update or `MarkFound` is an error; a permanent failure ends the run as failed
- [x] 1.8 `record-passkey-change`: `Await` in the workflow body; only `NotFound`, a failed or a cancelled run lets the removal go on
- [x] 1.9 `Issue`: an `AlreadyExists` is success only when the `Order` is `Paid`
- [x] 1.10 `remove-empty-discovered-series`: retried for 1 hour, then failed
- [x] 1.11 Release and verify in production: worker ready, no new failed workflow

## 2. backend: runtime and DBOS transaction (release 1)

- [x] 2.1 Upgrade to DBOS v1.11.0 with its migration if any; `TestDBOSMigrationsMatchModule` passes
- [x] 2.2 `start()` always records the enqueue; test a replay after the deadline
- [x] 2.3 `ownStatus` reads the attempt count unrecorded; test a recovered run sees the new count
- [x] 2.4 `usecase.Flow`: per-step retry policy and `Transaction` (bound `pgx.Tx`, stop gate); test one row after a stop between insert and record, none after a failure
- [x] 2.5 Stripe errors are stored as type, code, status, request id only
- [x] 2.6 Every workflow has a deadline; a test fails when a registered workflow is started without one
- [x] 2.7 Router redelivers `Unavailable` and `DeadlineExceeded` after 1 minute; drop the three per-consumer branches; database connection failure of the workflow client is `Unavailable`
- [x] 2.8 List every consumer that calls an external API directly, confirm a repeat each minute is safe, record it in design.md and fix what is not

## 3. backend: transactions and split steps (release 1)

- [x] 3.1 Move every database-only step to `Transaction`: unclaim, commit, revert commit, record capture, revert win, issue, checkout release, mark released, record the refund, cancel listings, dispute state, lottery draw outcome, resale draw, remove, remove-user, forget, passkey record and remove, Series create
- [x] 3.2 Split `refund-sold`, dispute accept and submit, concert search record-end, create-from-discovered; `Series` and signal ids are recorded before use; `Workflows.Start` leaves the settlement sweep step; under `Patched`
- [x] 3.3 Concert search: check the project's Gemini request limit against about 80 calls at once and record it in design.md; replace the self re-enqueue with the step's retry policy, and the `concert-search` queue's global concurrency with a rate limiter of 8 starts a minute; test the scenarios of `search-new-concerts`
- [x] 3.4 `deliver-notification`: render, create Notification (transaction), one child workflow per `PushSubscription` with 24-hour retry; Web Push `Topic` from the tag
- [x] 3.5 `deliver-reminder`: id (user, sale, stage), steps split, `RecordSent` retried and returned

## 4. backend: Email (release 1)

- [x] 4.1 `emails` migration, `Email` entity, `Email.Create`, `Email.Find` over the Postmark search, `email_id` metadata on the eleven send behaviors; adapter tests against a fake Postmark
- [x] 4.2 `EmailUseCase.Send` (`create` transaction, `send` with its retry policy, 1-minute wait on a recovered run); test every scenario of `usecase/email/send`; no step output holds a code or link
- [x] 4.3 Workflows `send-order-confirmation`, `send-lottery-loss`, `send-resale-entry-ended`, `send-resale-sold` replace the consumer sends; cancellation, refund, passkey change, verification, passkey link and `send-sign-in-links` use `EmailUseCase.Send`
- [x] 4.4 Stop writing the four send times on the new paths (old paths still call `Mark...Sent`); keep skipping a record that has one; one test per `send-*` that nothing is sent then
- [x] 4.5 Release, and verify in production: `DBOS launched`, no error logs of the send workflows, one confirmation email for a test purchase in the Postmark activity (v1.189.0; the Postmark activity of a test purchase is not verified, see design.md)

## 5. specification: the wire field

- [x] 5.1 Reserve field 13 of `entity.v1.Order` in place of `confirmation_send_time`, release the proto, verify BSR generation

## 6. backend: drop the columns (release 2)

- [x] 6.1 Before anything else, confirm read-only in production that no workflow started before the 4.5 release, the last one of release 1, is unfinished or failed, resolving those that are. Then replace each `Patched` with `DeprecatePatch` and delete its old path (backend AGENTS.md "Durable workflows"), and file an issue to remove the `DeprecatePatch` calls later
- [x] 6.2 Bump the generated types, remove the send time checks, the `Due` and `Mark...Sent` methods, drop the four columns; `make lint-schema` and migration tests
- [x] 6.3 Release, and verify in production: migration applied, no error names a dropped column

## 7. specification: main spec Purposes

- [ ] 7.1 Update the Purposes and sequence diagrams the delta does not replace: email send time rows of `order`, `lottery-entry`, `resale-entry`, `resale-listing`; the `send-*` diagrams; "stored status when the refresh fails" in `release-due-settlements`; `remove-empty-discovered-series`; `search-new-concerts`, whose diagram still says at most 8 call at once; `deliver-reminder`; `openspec validate --specs --strict` passes
