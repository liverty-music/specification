## Context

See proposal.md for why. Read at backend `82d23f5d`.

- **Transactions.** `Flow.Transaction` runs a workflow step in one transaction, and repositories join it through `rdb.WithStepTx`. Outside a workflow there are only two special cases, `FollowPlanRepository.Serialize` and `UserRepository.SerializeDeletion`. Under the first, a repository's own `Begin` still takes a second connection.
- **Confirm.** Both entry kinds read, store and release in separate calls. The fan's screen and the webhook run the same code at the same time.
- **Stripe under a lock.** `SetTier`, `Sync` and `Subscribe` call Stripe inside `Serialize`.
- **Workers.** `workflow-worker` has 5 database connections. `PaymentQueue` and `CheckoutQueue` run 2 workflows each.
- **Time limits.** The apps give up on a call after 10 seconds (`frontend/shared/config/app-config.ts`), the server after 30.
- **Settings.** `workflow-worker` already gets the Stripe key and the three `STRIPE_FOLLOW_PLAN_*` settings: it reads the whole `fan-api-config` of `fan-api` (checked in production on 2026-12-23). Only the backend's `WorkerConfig` does not read the three.
- **DBOS v1.11.0** can limit a queue per partition key (`WithPartitionConcurrency`).
- **Stripe** keeps the answer of an idempotency key, errors included, for at least 24 hours ([Idempotent requests](https://docs.stripe.com/api/idempotent_requests)).

## Goals / Non-Goals

**Goals:** close every check-then-write gap found, with two rules instead of one fix per case:
1. no Stripe write: lock the shared record, check and write in one transaction;
2. a Stripe write: a workflow, with the Stripe call and the transaction in separate steps.

**Non-Goals:**
- Delivery of announcements, resale and admission deadlines, one Event row per concert and database roles. Each is a later change.
- `Organizer.Delete`: it removes images and the Organization between its check and its removal. It needs a status of its own; the change that makes one Event row per concert, which comes before a real Organizer starts, takes it.
- A Series edit that removes a DRAFT date another member just added. No lock helps, because the request says nothing about the version it was edited from. The owner decided on optimistic locking in a change of its own: liverty-music/specification#1659.
- Gaps without a lasting effect: a cover image or an artist's hero image stored by two jobs at once, a repeated sales reminder, a duplicate concert search.

## Decisions

### 1. `usecase.Transactor`: lock one record, then check and write

```go
Run(ctx context.Context, lock Lock, fn func(ctx context.Context) error) error
```

`Run` opens one transaction, locks the row that `lock` names `FOR UPDATE` (NotFound when it is gone), and runs `fn` with `WithStepTx`, so every repository call inside joins. `fn` must not call another service; the one exception is `Subscribe` (decision 6). It replaces `FollowPlanRepository.Serialize`. A database conflict is Unavailable, as today.

| Lock | Calls |
|---|---|
| Series | `TicketSale` Create, SetWindow, SetVerificationRequirement; `Series` Update, Publish, Cancel, RegenerateShareURL; `TicketStock` Create, Delete; `Scanner` Create |
| User | `User` Update; `IdentityVerification` Create, Recheck; `FollowPlan` Subscribe, SetKeptArtists (both use `Serialize` today) and the store steps of decision 6 |
| Organizer | `Organizer` Deactivate, SetBusinessDetails, SetPlatformFeeRate, AssociateArtist, DisassociateArtist |
| Artist | `OfficialSite` Create, Update, and the store of RefreshOfficialSite |
| ConcertCandidate | Approve, Reject, and discovery's update of a ConcertCandidate |

So "every change by an Organizer to a Series, its Events or its sales locks the Series" is one rule. This lock is always the first one a transaction takes. The order after it stays as documented: stock, the stock's checkouts, entries and Orders, then the event.

What needs another service is done before `Run`: the venues of Series.Update and Approve, the verification provider, the music catalog, the identities of an Organizer. `fn` reads again and checks again.

**Rejected:** serializable isolation: every write path would need retries, and the calls to other services would still have to move out. A version column per entity: it finds the conflict but gives the user an error where waiting a few milliseconds gives a result.

### 2. Where a lock would be taken in the wrong order, the write carries the condition

- `VerifyMBID`: `UpdateMBID` takes an advisory lock and then the artist, so locking the artist first could deadlock. The write runs only while the artist is Unverified with the MBID that was looked up.
- `FillEventStartTimes` and `UpdateEventListedVenueName` run only while the event has no publish state, for Approve and for discovery.
- Organizer provisioning: when the change to active is refused because the Organizer was deactivated, provisioning (Create and ReconcileProvisioning) turns off the identities of the Organization. A Deactivate of an already deactivated Organizer turns them off too, so an admin can repeat it when that step failed.

### 3. A cancelled concert

`LotteryEntry.Create` and `Checkout.Commit` read the event's publish state `FOR SHARE`. A cancellation locks the same row for update, so it either waits for the entry or is seen by it. An entry stored first is then ended by `EndEnteredByEvent`.

Both take the stock before the event, because removing a concert or an Organizer (`eventRemovalLockQueries`) does: user, stock, event. `Commit` already locks the stock; `Create` takes it `FOR KEY SHARE`, which its insert of the Order needs anyway. `CancelEvents` takes no stock lock while it holds a PUBLISHED event. The removal also locks the events' Series, before everything else it takes: `CancelEvents` holds the Series and waits for the events, so a removal that reached the Series last deadlocked with it (5 times in 200 rounds of the mixed test, none in 320 after). A transaction that locks an event and then inserts a row of its Series (`TicketSale.UpsertDiscovered`, `Concert.Create`) takes the Series first too, `FOR KEY SHARE`.

A capture that was already sent to Stripe when the cancellation commits cannot be undone. Its Order becomes Paid and the admin refunds it with the others.

### 4. Confirm is one workflow per card authorization

```mermaid
sequenceDiagram
    actor Fan
    participant API as fan-api
    participant WF as Confirm workflow
    participant DB as Database
    participant Stripe
    Fan->>API: Confirm
    API->>WF: start confirm:(card authorization id)
    Stripe->>API: notice "authorized"
    API->>WF: start the same id (already running)
    API-->>Stripe: acknowledged
    WF->>Stripe: read the card authorization
    WF->>DB: check and store the entry (one transaction)
    alt refused
        WF->>Stripe: release the card authorization
    end
    WF-->>API: entry or refusal
    API-->>Fan: result
```

- Workflow names `confirm-lottery-entry` and `confirm-resale-entry`, on `CheckoutQueue` (workflows a person waits for), deadline 24 hours as for the issue of a Checkout.
- The RPC first checks the caller, returns an existing entry, and refuses a card authorization that is not Authorized **without starting the workflow**. Otherwise a result recorded too early would be returned to every later Confirm.
- Three steps: `read` the card authorization, `decide` in one transaction (the entry or the refusal, with the step's record), `release`.
- A refusal is a result (`code`, `message`), not an error, so no admin is paged. The release step runs only after a recorded refusal.
- The webhook only starts the workflow. The agreed outline had both sides wait; the notice has no use for the result, and waiting would make Stripe deliver again when the workflow is slow. Disputes already work this way.

### 5. Refund is one workflow per request

`refund-order:<order id>:<new id>`, on `CheckoutQueue`. Steps: check, refund at Stripe (look for a refund already made, then create one with the existing key `order-refund:<order id>`), commit in a transaction. The id is per request because a recorded refusal, for example an open Dispute, must not block a later try. Two runs at once stay safe through the lookup, the key and the condition in `CommitRefund`; Stripe answers the second of two requests in flight with the same key with 409, which is Unavailable, so the step tries again and finds the refund.

The check also refuses while a listing of the Order is allocated to a Won `ResaleEntry` whose Order is Pending. Refund requires a CANCELLED event, and no resale of such an event is charged for the first time, so once this check passes no sale of these tickets can be completed.

### 6. Tier change, Sync and dispute settles run in order

A new queue `in-order` has partition concurrency 1, so workflows with the same partition key run one after the other, and starts at most 10 workflows in a second over all keys (decision 11). A run that waits for Stripe or for its next try holds up only the runs of its own key.

| Workflow | Id | Partition key |
|---|---|---|
| `change-follow-plan` | per request | provider subscription id |
| `sync-follow-plan` | Stripe event id | provider subscription id |
| settle of a Dispute | unchanged | Order id |

- `change-follow-plan`: one step reads the tier Stripe holds and changes it as of the quote time the fan confirmed, so the charge equals the quote, with the idempotency key `follow-plan-change:<change id>` on the charge; a repeat of the step finds the new tier and charges nothing. Then it starts `sync-follow-plan` with the same partition key, and `SetTier` waits for both. The Sync is a run of its own because a Sync that fails for good must page an admin while the fan, who was charged, is told that the change succeeded.
- `sync-follow-plan`: one step reads the subscription and stores it in a transaction under the User lock; a second step cancels the subscription when the User is gone. Reading is not a step of its own: a run an admin resumes or forks after a newer Sync would store the old state it had recorded, and a lower tier removes follows.
- Queue order replaces the lock held during Stripe calls. A Sync that stores while `Subscribe` runs waits for the User lock and judges the FollowPlan as `Subscribe` left it. `Subscribe` stays in the RPC under the User lock: its answer is a payment secret. It is the one exception to rule 2.
- Runs of the settle workflow started before the release finish on the default queue, where they run today.
- **Every start names its partition key.** A workflow enqueued on a partitioned queue without one stays `ENQUEUED` and never runs. `dbos.RunWorkflow` refuses such a start, but the backend starts workflows by name with `dbos.Enqueue`, which does not. `Workflows.Start` and `Flow.Start` therefore refuse `in-order` without a key, and a key on any other queue.
- **An admin's resume and fork keep the order by themselves.** DBOS v1.11.0 keeps the queue and the partition key of a cancelled run, and resume and fork inherit them. `usecase.QueueOfWorkflow` exists because DBOS used to clear the queue; it is removed, with the comments that say so, once a read-only check finds no cancelled run without a queue in production.

**Rejected:** one queue with concurrency 1: while Stripe fails for one fan, every other fan would wait.

### 7. One wait of 8 seconds

Place, Confirm, Refund and SetTier wait 8 seconds and then fail with Unavailable, before the apps' limit of 10. The screens already treat this as "try again", and trying again gives the outcome of the same run, except for Refund and SetTier, where a new run finds the work done.

### 8. Who decided the URL of an OfficialSite

A new column `url_decided_by` on `artist_official_site`, with the values `catalog` and `admin`; existing rows become `catalog`, since the data does not say. It is not in the API.

### 9. Deletion of an account

A new kind `KIND_PENDING_RESALE_ENTRY`. A win blocks while its Order is Pending, for both kinds of entry. An app that does not know the new kind shows its existing line for other kinds.

### 10. The verification requirement is fixed when the sale opens

Decided by the owner on 2026-12-23. Today it can change at any time, and a winner without an `IdentityVerification` is then never issued a Ticket: the issue fails and an admin is paged. `SetVerificationRequirement` writes only while the database clock is before the sale's start time, under the Series lock. The organizer console shows the requirement without a choice from then on.

### 11. The payment queues limit starts, not the runs under way

Measured on 2026-12-23 against the local PostgreSQL, with a worker of 5 connections, a Stripe call of 500 ms and a transaction of 10 ms per confirm:

| Queue setting | Waiting | Confirms per second | Last answer | One confirm alone |
|---|---|---|---|---|
| 2 at once, read every second (before) | 200 | about 2 | about 100 s | about 2 s |
| 20 at once, read every 200 ms | 200 | 30.7 | 6.5 s | 0.8 s |
| 20 starts a second, read every 200 ms | 200 | 19.7 | 10.2 s | 1.0 s |
| **40 starts a second, read every 200 ms** | 200 | 36.3 | 5.5 s | 0.8 s |
| no limit, read every 200 ms | 200 | 106 | 1.9 s | 0.8 s |

A limit on the runs under way has a fault that no number removes: a step that fails with Unavailable is tried again at intervals of up to an hour and keeps its place, so after an outage of Stripe the queue stays full although Stripe answers again. So the queues limit how many workflows start in a second: `CheckoutQueue` 40, `PaymentQueue` 10, `in-order` 10, near the 100 requests a second Stripe allows in live mode. `CheckoutQueue` and `in-order`, whose workflows a person waits for, are read every 200 ms, and `Await` looks every 200 ms (DBOS: 1 s for both). The worker keeps its 5 connections.

## Preview and approval

- **Preview: no.** The withdrawal screen gains one line, and the Sales tab of the organizer console, which has no preview, loses a choice once a sale opens. The rest is payment behavior, which the preview hostname cannot verify because it receives no Stripe notice. The Stripe Sandbox E2E verifies it instead.
- **Approval before archive: yes.** The change alters payments.

## Scenarios without a test of their own

Both need a throwaway account that holds a Ticket, which would stay behind for a week after every run (frontend `docs/ci-coverage-gaps.md`). Automated tests cover each part.

@spec-manual stories/delete-my-account "Ticket for next week" -- not run end to end; frontend `delete-account-route.fixture.spec.ts` "Fan with an upcoming ticket" covers the screen and backend `user_uc_test.go` "Ticket for a concert next week" the refusal
@spec-manual stories/delete-my-account "After the concert" -- not run end to end; backend `user_uc_test.go` covers "Ticket for today's concert" and "Ticket for a past concert"

## Risks / Trade-offs

- **Confirm becomes slower and queues at a rush.** The sale's end time is judged when the entry is stored, so an entry confirmed in the last seconds of a rush could be refused. → `CheckoutQueue` answers 200 waiting Confirms in 5.5 seconds (decision 11).
- **More runs than the worker's 5 connections.** A step holds at most one connection, and only for its own statements, so another waits briefly and nothing deadlocks. → Measured without a limit: 200 runs at once ended in 1.9 seconds on 5 connections.
- **Series edits of one Series wait for each other.** They hold the lock for a few statements and never during a call to another service.
- **New lock orders.** → A test runs cancellation, removal of the concert, entry, commit and stock changes at once and accepts no deadlock.
- **Rollback.** Workflows of the new names stay pending under an older worker and continue when the new one returns. The new column has a default, so the older backend keeps working.
