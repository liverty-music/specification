## Why

Many calls read the database, decide, and write later in a separate transaction. Between the two, another request can change what the decision was based on, or the process can stop and leave half of the writes. An audit on 2026-12-22 and a reading of every usecase on 2026-12-23 found this pattern in tickets and payments, in admin work and in account settings. The worst cases:

- **A paid entry can lose its card authorization.** The fan's screen and the payment provider's notice both run Confirm. When they run together, one can release the card authorization that the other's entry depends on. A test reproduced it in 1 of 600 runs.
- **A cancelled concert can still charge or keep an entry waiting.** A checkout committed just after the cancellation is charged, and a lottery entry stored just after it stays Entered.
- **One ticket can be refunded twice.** An admin refunds an Order of a cancelled concert while a resale of one of its tickets is being completed.
- **Database transactions stay open while Stripe answers.** A tier change holds the fan's row and a database connection for the whole call.
- **An account can be deleted while a win is still being charged**, because the check looks for a win without an Order, and since entries have an Order from the start there is none.

The backend already has what is needed inside workflows (recorded steps, one transaction per step). RPCs cannot use it yet.

## What Changes

- **One transaction for a check and its write** in every call that does not write to Stripe. The call first locks the one record that all competing calls share (User, Series, Organizer, Artist or ConcertCandidate).
- **Confirm of a lottery entry and of a resale entry is one workflow per card authorization.** The fan's screen waits for its result. The payment provider's notice only starts it.
- **Refund by an admin, tier change and subscription sync are workflows**, with each Stripe write in its own step and no database transaction open meanwhile. Creating a card authorization or a payment screen stays in the RPC, because its answer carries a secret that must not be recorded.
- **A cancelled concert takes no more entries and charges no more checkouts**, even at the same moment.
- **Refund refuses while a resale of the Order is being completed**; the admin tries again after it.
- **An RPC waits at most 8 seconds for a workflow.** Place waits 30 seconds today, but the apps give up after 10, so the fan never sees its answer.
- **An official site URL set by an admin is never replaced by the daily refresh.**
- **The verification requirement of a sale is fixed when the sale opens.** A requirement added later left a winner without an IdentityVerification waiting for a Ticket that could not be issued.
- **Pending wins and resale entries block the deletion of an account.** The withdrawal screen gets one new line, for resale entries awaiting their draw.

## Capabilities

### New Capabilities
- `components/infrastructure/backend/process/database-decisions`: a decision and its write take effect together, and no database change waits for the payment provider.
- `components/usecase/identity-verification/create`: a renewal replaces the earlier verification in one change.
- `components/usecase/identity-verification/recheck`: a recheck marks only the verification it asked about.

### Modified Capabilities
- `components/usecase/lottery-entry/confirm`, `components/usecase/resale-entry/confirm`: one shared decision per card authorization.
- `components/adapter/fan/api/webhook/payment-events`: a notice starts Confirm or Sync and does not wait.
- `components/entity/lottery-entry/create`, `components/entity/checkout/commit`: refused for an event that is not PUBLISHED.
- `components/usecase/order/place`: waits 8 seconds.
- `components/usecase/order/refund`: runs to its end; refused while a resale is being completed.
- `components/usecase/dispute/settle`: settles of one Order run one at a time.
- `components/usecase/follow-plan/set-tier`, `components/usecase/follow-plan/sync`: run to their end, one after the other per subscription.
- `components/entity/follow-plan/change-subscription`: the change id, with which a repeated change is charged once.
- `components/usecase/follow-plan/subscribe`: runs one after the other with every change of the fan's FollowPlan.
- `components/usecase/ticket-sale/create`, `components/usecase/ticket-sale/set-window`, `components/usecase/series/update`, `components/usecase/series/publish`: checks hold when the write is made.
- `components/usecase/concert-candidate/approve`, `components/usecase/concert-candidate/reject`: one decision per ConcertCandidate.
- `components/usecase/ticket-sale/set-verification-requirement`, `components/infrastructure/organizer/web/route/event`: the requirement can change only until the sale opens.
- `components/usecase/organizer/deactivate`, `components/usecase/organizer/create`, `components/usecase/organizer/reconcile-provisioning`: Artists and status together; a deactivation wins over a running provisioning, identities included.
- `components/usecase/artist/verify-mbid`, `components/usecase/artist/refresh-official-site`: a late answer never overwrites an admin's change.
- `components/entity/official-site`, `components/entity/artist/create-official-site`, `components/entity/artist/update-official-site-url`, `components/usecase/official-site/create`, `components/usecase/official-site/update`: who decided the URL.
- `components/usecase/user/update`: concurrent updates keep each other's value.
- `components/usecase/user/list-deletion-blockers`, `components/usecase/user/delete`, `stories/delete-my-account`: resale entries and pending wins block a deletion.

No analytics event is needed: no fan action is added, and the results of the existing ones keep their events.

## Impact

- **specification:** one new `DeletionBlocker.Kind` and comments; one proto Release.
- **backend:** the usecases above, one transaction port, four workflows, one queue, one migration (a column on `artist_official_site`), `AGENTS.md`.
- **cloud-provisioning:** no change; `workflow-worker` already gets the follow plan settings.
- **frontend:** the new line on the withdrawal screen and in the admin console; the Sales tab of the organizer console.
- **Owner:** approves the plan and, after the production check, the archive. No `pulumi up`.
