## Context

See proposal.md. A backend workflow is an ordered list of steps run by DBOS. DBOS records the output of every step that returned, and on recovery or resume replays the recorded output instead of running the step again.

- A step is at-least-once until its output is recorded ([Steps](https://docs.dbos.dev/golang/tutorials/step-tutorial): "Steps execute **at least once**"). `dbos.RunAsTransaction` commits application writes with the step's record, so such a step is exactly once. The worker gives DBOS the same `pgxpool.Pool` the repositories use (`internal/di/worker.go`).
- A failure is an error, retried by the step's retry policy ([Workflows](https://docs.dbos.dev/golang/tutorials/workflow-tutorial): "those should be performed in steps with configured retries"). The retry predicate of this backend is `Unavailable` or `DeadlineExceeded` (`internal/infrastructure/workflow/workflow.go`).
- A step's retry count and wait are kept in memory only; after a restart the step starts from its first try at once.
- `rdb.TracedPool` runs `Query`, `QueryRow` and `Exec` on a transaction bound to the context (`rdb/bound_tx.go`); `Begin` takes a connection of its own. DBOS v1.11.0 adds `dbos.PgxTx`; v1.10.0 cannot reach the transaction.
- Postmark has no idempotency key. `GET /messages/outbound?metadata_<name>=<value>` finds sent messages by metadata; values hold 80 characters, messages are kept for the account's retention period, 45 days by default and 7 to 365 days with Postmark's Retention Add-on. Indexing measured on 2026-12-17: 3.0 to 14.8 seconds.

## Audit

Every workflow registered in `cmd/worker` and the shared runtime, read at backend `764045db` against ten rules (failure is an error; no hand-written retry; temporary failures are `Unavailable` or `DeadlineExceeded`; a re-run has the same effect and output; a database write that changes on re-run is a transaction; one external effect per step; an external effect has a key or checks first; deterministic workflow body; no DBOS operation in a step; no secrets or large payloads recorded). Static reading; nothing was run. The findings are the items of tasks.md.

Judged not to violate the rules: Stripe `Capture` and `Release` send no key but read the `PaymentIntent` state first; the dispute reread loop follows a concurrent change and is not a retry; `end-follow-plan` ends several Subscriptions in one step and skips ended ones; verification emails issue the code and send in one step so that the code is never recorded, after `Email.Find`.

## Goals / Non-Goals

**Goals:** every finding of the audit is fixed; each kind of effect has one mechanism.

**Non-Goals:** emails Zitadel sends itself; delivery confirmation (specification#1628).

## Decisions

### Database writes are transaction steps

`usecase.Flow` gains `Transaction`. The infrastructure flow runs it with `dbos.RunAsTransaction`, binds `dbos.PgxTx(tx)` to the context and holds the same stop gate as `Step`. The system database is the product database, so DBOS needs no table of its own for this. DBOS v1.11.0 waits between the tries of a step inside its transaction, so `Transaction` records a failed try as a step and sleeps durably between tries; a serialization failure, a deadlock or a lost connection is tried again by DBOS in a new transaction without a record. **Every step that only writes the product database uses it**, also where a second run happens to be harmless today, so no step needs a separate argument for why it may stay plain.

Only `Query`, `QueryRow` and `Exec` join the bound transaction. A repository method that begins its own transaction must use the bound one instead (nested as a savepoint) before it is called inside `Transaction`; a test per such method rolls the outer transaction back and checks that nothing is stored.

### An email is `create` then `send`

```mermaid
sequenceDiagram
    participant W as workflow
    participant DB as product database and DBOS record
    participant M as Postmark
    W->>DB: step "create" (transaction): insert Email, read recipient and body fields
    W->>M: step "send": search metadata_email_id
    alt found
        M-->>W: MessageID
    else not found
        W->>M: POST, metadata email_id = Email.id
        M-->>W: MessageID, or an error
    end
    W->>DB: step "send" output: MessageID
```

| Step | Output | Never recorded |
|------|--------|----------------|
| `create` | `Email.id`, recipient address and language, body fields | code, link |
| `send` | `message_id` | composed subject and body, code, link |

- The key is `Email.id`, made by the first step and replayed from its record, so every try of `send` uses the same key. `Fork` from `send` keeps it; a run from the start makes a new `Email`.
- Search and POST are in one step: a search recorded in an earlier step would replay "not found" and the POST would run again.
- `send` has the retry policy first 1 minute, factor 2, at most 1 hour apart; the workflow deadline is 24 hours. 1 minute is above the measured indexing time. `send-verification` also limits the tries to 4. Before release 1 moves it to `send`, its `send` step waits 64 seconds before the first retry: DBOS varies a retry interval by 5%, and 64 seconds stays above 1 minute.
- A run taken up again after its process stopped waits 1 minute before the search, because DBOS restarts the step at once. The step reads its run's attempt count without recording it (see "Runtime").
- `emails` holds `id`, `kind`, `create_time`. No address, subject or body.
- Code or link emails (verification, passkey registration, sign-in links) are composed inside `send` after the search, so a code is issued only when the email is about to leave.
- The four consumer sends (`ORDER.paid`, lost lottery entry, ended resale entry, refunded listing) and the organizer sign-in goroutine become workflows. The RPC of the sign-in links starts its workflow for every accepted request, whether or not the address owns an Organizer.

### A push is one child workflow for each `PushSubscription`

`deliver-notification` renders (step), creates the Notification (transaction) and starts one child workflow per `PushSubscription`, whose `send` step is retried for 24 hours; the parent awaits them for the outcome. A down endpoint delays no other browser. A push service cannot say whether a message was accepted, so a repeat is made invisible: the same `tag` replaces the shown notification, and the Web Push `Topic` header (RFC 8030 section 5.4) keeps only the latest undelivered one.

`deliver-reminder` has the workflow id (user, sale, stage) instead of (user, sale, stage, scan period): the step retry replaces the later scan as the retry.

### Temporary failures carry their code to the step

| Adapter | Change |
|---------|--------|
| `stripe_card_authorization.go` | 429, 503, 409 become `Unavailable` |
| `stripe_settlement.go` reads, Stripe dispute reads | 500, 502, 504 become `Unavailable` / `DeadlineExceeded`; money writes keep `Internal` (Stripe stores a 500 under the key, the outcome is unknown) |
| `mail/email_verification.go`, `passkey_registration_link.go` | keep the inner code instead of wrapping `Internal` |
| Zitadel adapters | unreachable and `ResourceExhausted` become `Unavailable` |
| Web Push sender, Google Places | 429, 5xx, network become `Unavailable`, timeout `DeadlineExceeded` |
| `create-from-discovered` step | the method `SearchPlaces` keeps its `ResourceExhausted`; the step that calls it fails as `Unavailable` |
| workflow client | database connection failure becomes `Unavailable` |

### Steps with several effects are split

| Today | Becomes |
|-------|---------|
| `refund-sold` "refund" | read, create refund, record (transaction) |
| dispute "accept", "submit" | Stripe call, then database (transaction) |
| concert search "record-end" | database (transaction), then the PostHog signal with an event id recorded before it |
| create-from-discovered "create" | resolve places, write (transaction), signal; `Series` ids recorded before the write |
| release sweep claim and `Workflows.Start` | the step returns the claims, the workflow body starts `Release` |
| passkey "await-added" | `Await` in the workflow body; only `NotFound`, a failed run and a cancelled run let the removal go on |

`release-due-settlements` runs one step per Settlement with 3 tries, collects the failures and returns them at the end. A child workflow per Settlement would need an id that neither blocks a later eligible run nor reports the same broken Settlement every 5 minutes; the sweep already is that retry.

In the body no step retries the wait, so the removal retries it itself while the addition has not ended (`DeadlineExceeded`, after one blocking wait) or the engine cannot be asked (`Unavailable`, 10 seconds apart); the workflow deadline bounds it. A wait that fails for any other reason than the three above ends the run as failed.

`remove-empty-discovered-series` retries its step with a first interval of 1 minute, factor 2 and 7 tries: the last try is 63 minutes after the first. The options are not recorded, so no patch is needed.

### Concert search retries its step

The self re-enqueue is replaced by the step's retry policy (first 1 minute, at most 1 hour apart). The step reads `ConcertSearch` and the Artist and then calls `Concert.Search`, so every try checks again; it fails permanently once 20 hours have passed since the search time.

The `concert-search` queue drops its global concurrency of 8 and gets a rate limiter of 8 starts a minute ([Rate limiting](https://docs.dbos.dev/golang/tutorials/queue-tutorial#rate-limiting): "especially useful when working with a rate-limited API"). Global concurrency counts every `PENDING` run, so a run waiting between step retries would hold a place; the limiter counts only runs started within the last period (`DequeueWorkflows`, v1.11.0). The aim of the old cap, moving the daily batch while staying far below Gemini's request limits, is a limit on frequency.

| Candidate | Why not |
|---|---|
| Keep the delayed self re-enqueue | a hand-written retry, and a busy call is not recorded as a failure |
| Suspend mode (`Sleep` with `WithSleepSuspend`) | frees queue capacity, but is part of the paid Enterprise Extensions, needs Conductor, and covers `Sleep`, not step retries |
| Step retry with the global concurrency kept | rejected on 2026-12-07 (`move-concert-search-to-flex-tier` D2): 8 busy searches block all others |

Accepted: more than 8 calls can run at once (at most one per due Artist, about 80); after a restart every waiting search calls again at once, because the Go SDK keeps step retry state in memory ([dbos-transact-golang#581](https://github.com/dbos-inc/dbos-transact-golang/issues/581)). The Gemini request limit of the project is checked before release (task 3.3).

### Runtime

- `start()` (`internal/infrastructure/workflow/client.go`) reads the clock before recording its enqueue and returns without a step when the deadline passed, which breaks replay. It always records the enqueue.
- `ownStatus` reads the attempt count with `ListWorkflows` inside a workflow, which DBOS records as a step, so a recovered run sees the old count. It is read without recording. DBOS v1.11.0 records a listing made with the workflow context as the step `DBOS.listWorkflows`, so every run started before this change holds it as its first step: the unrecorded read goes under `Patched`, and an older run keeps the recorded one.
- `usecase.Flow` gains a per-step retry policy.
- Errors stored by DBOS keep type, code, status and request id of a Stripe error, not its full JSON (which may hold a `PaymentIntent` with `client_secret`; whether the live response does is unverified).
- Every workflow gets a deadline: emails and pushes 24 hours, reminders the reminder's expiry, money and dispute workflows 7 days, scheduled runs their interval or 1 day.

### The email send times are removed

`confirmation_send_time`, `loss_email_send_time`, `ended_email_send_time`, `sold_email_send_time` record what the workflow records, and go with their `Due` and `Mark...Sent` methods, in two releases: first stop writing them and keep skipping a record that has one (tests in the tasks), then remove the check and the columns. `entity.v1.Order.confirmation_send_time` has no reader in `frontend`.

### Changes to running workflows

Each workflow whose step list changes goes through `Patched`, so a run in flight at the deploy replays its old path, which keeps the methods and columns it calls. The second release starts only once no run started before the last deploy of the first (task 4.5) is unfinished or failed; it replaces `Patched` with `DeprecatePatch` and deletes the old paths. The `DeprecatePatch` calls are removed by a later issue.

### Preview and approval

- **Preview: no.** The workflow worker, event consumers and adapters have no preview.
- **Approval before archive: yes.** The second migration drops columns, and payment workflows change.

## Risks / Trade-offs

- [Postmark indexes later than the next try] a second email, today's behaviour. Also two executions of one run at the same moment ([dbos-transact-py#818](https://github.com/dbos-inc/dbos-transact-py/issues/818)). Accepted by the owner (2026-12-17).
- [A Settlement, send or search with a permanent failure] is now reported to an admin where it was silent; expect more reports at first.
- [Recipient address in the `create` output] same database as its source, deleted with the run after 30 days.
- [A failed run whose cause was a wrong address] must be run from the start, not from `send`.

## Consumers that call an external API (task 2.8)

The router delivers a message again after 1 minute when its handler fails with `Unavailable` or `DeadlineExceeded`, as often as it takes. Read at backend `954b97ab`, every consumer whose handler calls an external API itself, and whether a repeat each minute is safe:

| Consumer | External call | A repeat each minute |
|---|---|---|
| `artist_consumer` `VerifyMBID` | MusicBrainz read | Safe: a read, and the write checks that the MBID is still unverified. MusicBrainz allows one request per second. |
| `artist_image_consumer` `SyncArtistImage` | fanart.tv read | Safe: a read, then an overwrite of the same artist's images. |
| `series_image_consumer` `Process` | Cloud Storage read and write | Safe: the variants are written under their ids, the cut-over is one transaction, and a request whose original is already deleted ends without an error. |
| `analytics_consumer` | PostHog capture | Safe: PostHog's `uuid` of the announcement drops a second capture. |
| `order_paid`, `lottery_entry_result` (loss), `resale_entry` (ended), `resale_listing_refunded` (sold), `cancellation_notice` | email send | Safe only until 4.3: each send records its send time after the provider accepted, so a provider that accepts and then times out sends a second email. Task 4.3 replaces these sends with the workflows of 4.2, whose email id is looked up at the provider before a repeat. |
| `ticket_journey_tracking_consumer` `DiscoverOnTracking` | Gemini grounded search | **Not safe**: Gemini bills a search that timed out, and the search is recorded only after it succeeded, so a search that always times out would be paid every minute. The NATS consumer has `maxDeliver: -1`, so the redelivery would not stop. `DiscoverForArtist` returns a failed search of a tracking (`Unavailable` or `DeadlineExceeded`) as `Internal` with the original text, which keeps the earlier behaviour: 3 tries in the router, then the poison queue; the daily run searches the series again. A failure of the database stays `Unavailable` and is delivered again after a minute. The requirement "A failure is retried without affecting the journey" of `discover-on-tracking` says DiscoverOnTracking fails "with that error"; task 5.1 words it as failing with the failure of the search, as `Internal` when the search was unavailable or too slow. Fixed with a test in 2.8. |

`follow_search`, `notification`, `checkout`, `passkey`, `lottery_cancellation`, `lottery_entry_entered` and `ticket_sale_announcement` call no external API themselves: they start a workflow or write the database.

### Findings while implementing tasks 3.1 and 3.2 (2026-12-18)

- A step recorded as a function step replays under the same name when the code makes it a transaction step: DBOS matches a step by position and name, and both kinds are encoded the same way. So the move of a database-only step to `Transaction` (3.1) needs no `Patched`; `TestRuntime_RunRecordedAsAStepReplaysAsATransactionStep` proves it. The splits of 3.2 add or rename steps, so each is under its own `Patched`.
- A transaction step runs on the connection of the workflow's pool, so that pool needs `search_path=app` as in production; the story tests had none and failed with "relation ticket_sales does not exist".
- The `Series` ids of create-from-discovered need no recording: the whole batch is one transaction step, so a retried try rolls back the earlier ids with the rows. The place lookups are a step before it, and inside the transaction a place nobody looked up (the Artist's stored events changed in between) stages the event for review instead of calling the catalog.
- Counters and signals move out of transaction steps: a retried transaction would count again. The signal of a batch and of a search is sent under an id recorded in a step before.
- `Disputes.SendEvidence` returns the inquiry flag it sent for, and `RecordContested` matches it, so an escalation recorded between the two steps stays Open for its own answer (found by the commit review).
- The settlement sweep already starts `Release` from the workflow body (the claim is the only step), so that part of 3.2 needed no change.

### Gemini request limit against the search burst (task 3.3, measured 2026-12-18)

The Service Usage API of `liverty-music-prod` (`generativelanguage.googleapis.com`, `consumerQuotaMetrics`, read only) lists "Generate content requests per model" for `gemini-4-hydrogen`, the model of the concert searcher: 1,000 a minute at the lowest paid tier, 2,000 a minute at paid tier 2 and 40,000 a minute at paid tier 3; the daily limit is 100,000 at paid tier 2. About 80 calls at once are far below the lowest of these, and the rate limiter of 8 starts a minute keeps the steady rate far below it too. The free tier (15 a minute) does not apply: the project is billed for the Gemini search SKU.

### Findings while implementing tasks 3.3 to 3.5 (2026-12-18)

- A `deliver-notification` run starts its `send-push` runs after it has begun, so with the same 24 hours a browser that stayed down all day outlived the run that awaited it. The delivery now has `messageTimeout` plus one hour (`deliverTimeout`), found by the commit review of the split.
- A `deliver-reminder` request now carries `expire_time`, the expiry of the stage, and its `send-push` runs end by it, so a push service that is down at the expiry cannot deliver a reminder after the sale opened (CI review of the section 3 PR). A request recorded before the field has none and keeps the day.
- A push service that answers 404 for an unregistered browser (FCM does) is a gone browser like 410, not a permanent failure that pages an admin on every notification (CI review).
- Known limit of the concert search retry: the retry state (`called`, the last error kind) is in memory, so after a worker restart in the middle of the retries and a next try past the 20-hour window, the search ends as failed without its `concert.search.completed` signal and error kind. A step cannot read its run's start time to tell this from a search queued late. Not fixed; the effect is one lost signal.
- The workflow worker passed no `Workflows` to the notification use case. The steps now await the sends, so `registerNotificationWorkflows` builds the workflow client like the concert workflows do.

### Findings while implementing tasks 4.1 to 4.4 (2026-12-19)

- **`SendEmail` is a function, not a method.** Go has no generic methods, and the content a workflow keeps between its two steps differs for each kind, so `EmailUseCase.Send` of the specs is the generic function `usecase.SendEmail[C](ctx, f, uc, req)`; `EmailUseCase` holds the Email store, the finder and the wait.
- **`Flow.Resumed()` tells a run taken up again.** It is true when DBOS's `recovery_attempts` of the run is above 1, and the send step waits 1 minute on its first try then. Whether an admin's resume of a workflow counts as such is not verified: DBOS sets the same counter for a resume and for a recovery after a stop, so a resumed run may wait once too; the wait only delays.
- **The retry interval is 64 seconds, not 60.** DBOS shortens each wait by up to 5 percent; `emailRetryInterval` keeps the first wait at least a minute after that.
- **The organizer API starts a workflow now.** `OrganizerService.SendSignInLinks` ran its lookup and send in a goroutine that a stop lost; it starts `send-sign-in-links` instead, with a fresh id for every request the per-address limit allows. The organizer API workload therefore connects to the workflow tables: `ServerConfig.StartsWorkflows()` includes `WorkloadOrganizer`, and a grant migration gives `organizer-console-api@%.iam` the `dbos` grants (as `fan-api`, `backend-app` and `admin-console-api` have), with `TestMigrationGrants` extended. The reception API still starts none. The role grants of the Cloud SQL IAM user and the workload's `DBOS` settings in cloud-provisioning are not checked here; the first prod run of `send-sign-in-links` is the check (task 4.5).
- **The sign-in links workflow keeps the address the caller typed** in its input, as the workflow input has to name what to look up. The recipient and Organizers are kept by the create step.
- **A verification email that fails after its last try ends the workflow**, as the spec says, and is reported for an admin; the old path logged and finished.
- **Dead settings removed.** The API and the consumer no longer send any email, so `ServerConfig.Postmark` and `ConsumerConfig.Postmark`, and their `POSTMARK_REPLY_TO_ADDRESS` requirement, are removed; only the worker sends and keeps them. The extra variables on the two deployments in cloud-provisioning do nothing now; removing them is a cleanup there.
- **Consumers are slimmer.** The consumer's `NotificationUseCase` is built with the Order store only (for `SendEventCancelled`); everything else the email workflows read is wired in the worker (`workerNotificationDeps`).
- **Old paths stay until 6.1.** The `Mark...Sent` methods, the `...Due()` checks and the four columns are kept; the new paths skip a record that has a send time and never write one.

### Release 1 in production (task 4.5, 2026-12-19)

- backend#1085 merged as db0f40a9; the `deploy.yml` runs of the merge commit and of the next renovate merges were cancelled by newer pushes, so v1.189.0 was cut at `dc79272a` (contains db0f40a9), the first main head whose push run finished.
- Read-only checks after the rollout: every backend Deployment runs `v1.189.0`; `workflow-worker` logged `DBOS launched` and no ERROR or WARN since start; `workflow list -status ERROR,MAX_RECOVERY_ATTEMPTS_EXCEEDED,CANCELLED` returned `null`; `organizer-console-api` connected to schema `dbos` as `organizer-console-api@...iam` with no permission error, so the grant migration and the new workflow start work.
- **Not verified**: one confirmation email for a test purchase in the Postmark activity, and a first real `send-sign-in-links` run. Neither has happened since the rollout (no purchase or sign-in request yet); the first real one is the check.


### Release 2 (tasks 6.1 to 6.3, 2026-12-19 and 2026-12-20)

- **No older run left (6.1).** A read-only `workflow list` of production on 2026-12-19 returned no run in PENDING, ENQUEUED, DELAYED, ERROR, CANCELLED or MAX_RECOVERY_ATTEMPTS_EXCEEDED, so no run that started before release 1 (v1.189.0) was unfinished or failed.
- **Patches deprecated.** The `Patched` calls this change added became `DeprecatePatch` and their old paths were deleted: `send-through-email-usecase`, `create-from-discovered-steps`, `search-step-retry`, `search-end-steps`, `dispute-provider-and-database-steps`, `refund-sold-split`, `deliver-to-each-browser`, `passkey-await-in-body`, `deliver-reminder-steps`. Patches that predate this change (`discovery-queue`, `submit-reads-stored-inquiry`, `settlement-step-per-settlement`, `end-follow-plan`, `forget-removed-identity`) stay as they are. Removing the `DeprecatePatch` calls is backend#1099.
- **Exported methods only tests call.** `CreateFromDiscovered`, `NotificationUseCase.Deliver`, `DeliverReminder` and `Disputes.Accept`/`SubmitEvidence` stay: they carry specified behaviors and many annotated tests, and moving those tests to the workflow path is its own work (backend#1100).
- **The migration follows the release (6.2).** A backend merge applies migrations to production at once, before the release replaces the Pods. Dropping the columns in the same PR as the code that stops reading them would make v1.189.0 fail on a missing column in between (the commit review of the first version of the PR found it). So release 2 is two PRs: backend#1104 (code, released as v1.190.0) and backend#1107 (the migration, merged once every Deployment ran v1.190.0).
- **Verified in production (6.3).** Every backend Deployment ran v1.190.0. `backend-migration` reported version `20261220012515` applied. Logs of `workflow-worker`, `fan-api`, `event-consumer` and `organizer-console-api` for the 10 minutes after the migration hold no error naming a dropped column, and `workflow list` for PENDING, ENQUEUED, ERROR, MAX_RECOVERY_ATTEMPTS_EXCEEDED and CANCELLED returns none.

## Scenarios verified by hand

Four scenarios have no automated test, because nothing in this repository can run them. The backend session confirmed on 2026-12-20 that it calls `CreatePasskeyRegistrationLink` with `ReturnCode` and sets no expiration (`internal/infrastructure/zitadel/passkey_registration_link.go`), so the lifetime and the single use are Zitadel's. That the Zitadel setting is 1 hour is not yet verified: the manual run below checks it.

@spec-manual components/entity/user/send-passkey-registration-link "Link opened on a new device" -- a real Zitadel run: open the link on a phone within 1 hour, confirm the passkey, and see one more passkey on the identity
@spec-manual components/entity/user/send-passkey-registration-link "Link older than 1 hour" -- a real Zitadel run: open the link 61 minutes after it was sent and see the hosted login refuse it; also read the passkey registration code lifetime in the Zitadel settings
@spec-manual components/entity/user/send-passkey-registration-link "Link used twice" -- a real Zitadel run: start a registration with the link, open it again and see that no passkey is registered
@spec-manual components/infrastructure/backend/process/durable-workflows "Code that would be recorded" -- a rule on how steps are written, with no behavior to run: reviewed in the code review of every workflow step; the neighbouring scenario "Code carried by the step's email" is tested
