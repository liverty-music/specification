Every backend task that closes a gap ships a test that fails before the fix and passes after it; quote both results in the pull request.

## 1. specification: new blocker kind (components/usecase/user/list-deletion-blockers)

- [x] 1.1 Add `KIND_PENDING_RESALE_ENTRY` to `DeletionBlocker.Kind`, name ResaleEntry in the comment of `KIND_PAYMENT_IN_PROGRESS`, and state in the comments of Place, Confirm, SetTier and Refund that UNAVAILABLE can mean "still being completed", and in SetVerificationRequirement that it fails with FAILED_PRECONDITION once the sale has opened. Merge, release, and confirm that BSR generation finished.

## 2. cloud-provisioning: settings of the worker (components/usecase/follow-plan/sync)

- [x] 2.1 Check that `workflow-worker` gets the three `STRIPE_FOLLOW_PLAN_*` settings of `fan-api`. It does: both Deployments read the same ConfigMap `fan-api-config`, in production too, so no change is needed.

## 3. backend: check and write in one transaction

- [x] 3.1 Add `usecase.Transactor` (design decision 1) and replace `FollowPlanRepository.Serialize` where no Stripe write is inside. Verify with an integration test that a failure of the second write leaves none, that a second caller waits for the first, and that a missing row is NotFound.
- [x] 3.2 Series lock (usecase/ticket-sale/create, set-window, set-verification-requirement, usecase/series/update, publish, and Cancel, RegenerateShareURL, TicketStock and Scanner). Verify with concurrent integration tests: two overlapping sales, a sale against a start time change, UNLISTED against publish.
- [x] 3.3 User lock (usecase/user/update, usecase/identity-verification/create, recheck, and `FollowPlan` SetKeptArtists, whose behavior stays the same). Verify the scenarios of the three specs, and that the existing concurrency tests of SetKeptArtists pass on `Transactor`.
- [x] 3.4 Organizer lock and provisioning (usecase/organizer/deactivate, create, reconcile-provisioning, SetBusinessDetails, SetPlatformFeeRate, AssociateArtist, DisassociateArtist). Verify that a deactivation during provisioning leaves no enabled identity.
- [x] 3.5 ConcertCandidate lock and guarded event updates (usecase/concert-candidate/approve, reject). Verify approve against reject, a double reject, and that an Organizer's event is not filled.
- [x] 3.6 Guarded MBID writes (usecase/artist/verify-mbid). Verify with a catalog double that corrects the MBID during the lookup.
- [x] 3.7 Migration for `url_decided_by`, and RefreshOfficialSite, OfficialSite Create and Update under the Artist lock (entity/official-site, usecase/artist/refresh-official-site, usecase/official-site/create, update). Verify the scenarios and that existing rows are `catalog`.
- [x] 3.8 Refuse a not PUBLISHED event in `LotteryEntry.Create` and `Checkout.Commit` (entity/lottery-entry/create, entity/checkout/commit). Verify each against a concurrent cancellation, and run cancellation, removal of the concert, entry, commit and stock changes together without a deadlock.
- [x] 3.9 Count pending resale entries and wins with a Pending Order as blockers (usecase/user/list-deletion-blockers, usecase/user/delete).
- [x] 3.10 Refuse a change of the verification requirement once the sale has opened, checking and writing under the Series lock (usecase/ticket-sale/set-verification-requirement). Verify both sides of the start time by the database clock, and a change that runs at the same time as a SetWindow that moves the start time earlier.

## 4. backend: Stripe writes as workflow steps

- [x] 4.1 One wait of 8 seconds for Place, Confirm, Refund and SetTier (usecase/order/place, design decision 7).
- [x] 4.2 Confirm workflows for both entry kinds, and the webhook that only starts them (usecase/lottery-entry/confirm, usecase/resale-entry/confirm, adapter/fan/api/webhook/payment-events). Verify with the audit's race test (1 failure in 600 runs before, none in 6,000 after) and with a stop between refusal and release.
- [x] 4.3 Refund workflow and the check for a resale being completed (usecase/order/refund). Verify a database failure after the refund, a retry after a won Dispute, and a cancellation during a resale.
- [x] 4.4 `WorkerConfig` reads the three `STRIPE_FOLLOW_PLAN_*` settings and requires them as the API servers do. Queue `in-order` with its partition key on every start, (design decision 6); `change-follow-plan` and `sync-follow-plan`; no Stripe write under a lock except in Subscribe (usecase/follow-plan/set-tier, sync, subscribe). Verify that the charge equals the confirmed quote, that a stop after the charge charges once, that two runs of one subscription never overlap while two subscriptions do, that a start without a partition key is refused, and that a cancelled run an admin resumes or forks waits for the other runs of its subscription.
- [x] 4.5 Dispute settles on `in-order` by Order (usecase/dispute/settle). Verify two partial Disputes settled at once.
- [x] 4.6 Measure confirms per second at 200 waiting Confirms with a Stripe double that takes 500 ms; set the limits of the payment queues and the worker's connections from the result, and record both in design.md (decision 11).
- [x] 4.7 Update backend `AGENTS.md`: the two rules, `Transactor`, the lock table, the queue `in-order`. Extend the Stripe Sandbox E2E to a lottery Confirm, a refund and a tier change through the workflows.
- [x] 4.8 Merge, run the Stripe Sandbox E2E, release, and verify read-only in production: the migration is applied, all backend images run the release, the new queue is registered, and no workflow needs an admin.
- [x] 4.9 Read in production, read-only, whether a cancelled run without a queue is left. Resolve each one with the runbook `workflow-needs-admin.md` first (resume and delete are the owner's to approve), then remove `QueueOfWorkflow` and the comments and test that say DBOS clears the queue (design decision 6). Verify that a cancelled run an admin resumes or forks keeps its queue and its partition key.
  - 2026-12-23: production holds no workflow in any status but SUCCESS, so `QueueOfWorkflow` was removed in the first PR already (backend#1119). Read again after the release of v1.192.0 the same day: 106,677 runs, all SUCCESS, none without a queue.

## 5. frontend: the new blocker and the Sales tab (stories/delete-my-account, components/infrastructure/organizer/web/route/event)

- [x] 5.1 Show `KIND_PENDING_RESALE_ENTRY` on the withdrawal screen (Japanese and English) and in the admin console's user screen. Verify with the mapper and route tests.
- [x] 5.2 Offer the verification requirement on the Sales tab only until the sale opens (infrastructure/organizer/web/route/event). Verify every scenario of the delta with screen tests.
- [ ] 5.3 Merge, release, and verify that production serves the release.

## 6. specification: close out

- [ ] 6.1 Update the sequence diagram in the Purpose of every changed usecase spec that no longer matches, among them lottery-entry/confirm, resale-entry/confirm, order/refund, order/place (8 seconds), user/list-deletion-blockers (Pending Order, ResaleEntry), follow-plan/set-tier, follow-plan/sync, follow-plan/subscribe, organizer/create and organizer/reconcile-provisioning.
- [ ] 6.2 **Owner:** approve the archive after reading the page of what shipped.
