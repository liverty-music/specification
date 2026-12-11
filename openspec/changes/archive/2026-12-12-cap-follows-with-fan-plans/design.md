## Context

See proposal.md (Why) for the cost problem. The facts that shape the approach:

- **Follows.** `followed_artists` (backend `schema.sql`) holds `user_id`, `artist_id`, `hype`, `hype_set_by` with primary key `(user_id, artist_id)` and no timestamp (migration `20260223130000_drop_audit_timestamps.sql` dropped them). `follow_repo.go` `Follow` inserts and records `FOLLOW.created` in the outbox in one transaction. Nothing counts or limits follows.
- **Concert search freshness.** `concert_uc.go` `skipSearch` skips an artist whose `ConcertSearch` is fresh (`GCP_GEMINI_SEARCH_CACHE_TTL`, prod 96h), found within the discovery window (14 days) or pending. `concert_searches.last_find_time` is NULL for an artist never found.
- **Payments.** The backend uses `stripe-go/v87` for tickets and the Connect payouts; the fan app uses an embedded Payment Element (`stripe-service.ts`), not hosted Checkout. One webhook endpoint (`POST /stripe-webhook`) applies each event once through `processed_webhook_events`. cloud-provisioning registers the endpoint and its event list with a Pulumi dynamic resource (`src/stripe/dynamic/webhook-endpoint.ts`, events in `src/stripe/webhook-events.ts`). Prod points at a Stripe sandbox account; no livemode account exists yet. No Billing, Customer or Subscription code exists.
- **Rate limiting** (`ratelimit.go`) is a per-pod, per-second token bucket over every RPC. It cannot count follows per day, so the daily cap lives in the follow store.
- **Guest follows** live in `guest.followedArtists` and are merged one Follow call at a time after sign-in (`follow-store.ts` `migrateGuestFollows`). An item that fails stays in the queue and is retried on every authenticated start.

## Goals / Non-Goals

**Goals:**
- No fan, signed in or guest, can follow more artists than their plan allows, or newly follow more than 50 artists in one day, whatever the client sends.
- Paying, changing tier, failed payments and ending a plan all reach the FollowPlan through one path (provider notice → Sync) that does not depend on notice order.
- Values a screen shows come from an RPC or from the tier table the spec defines (see "Tier table" below).

**Non-Goals:**
- Raising the Gemini spend cap as revenue grows, and degrading search gracefully near the cap. Both are operations outside this change.
- Annual plans, trials, coupons, family plans.
- Real money. Plans run on the same Stripe account as ticket sales; it leaves test mode only through `payments-legal-compliance`.

## Decisions

### FollowPlan is its own entity and table

A fan's plan has a lifecycle (paid, payment failed, tier from the next period, kept artists) that does not belong on User. Table `follow_plans`:

| column | type | note |
|---|---|---|
| `user_id` | uuid PK, FK users ON DELETE CASCADE | |
| `tier` | enum `live_house`, `hall`, `arena` | |
| `status` | enum `active`, `payment_failed` | `payment_failed` while the provider retries a failed renewal |
| `next_tier` | enum, NULL | set while a smaller tier is scheduled for the next period |
| `period_end_time` | timestamptz, NULL | NULL on LIVE HOUSE |
| `provider_customer_id` | text, NULL | Stripe Customer |
| `provider_subscription_id` | text, NULL, unique | Stripe Subscription |
| `kept_artist_ids` | uuid[] NOT NULL default `{}` | |

A fan with no row is on LIVE HOUSE. A row is created the first time the fan starts paying (it keeps the Customer id) and is never deleted while the User exists; ending a plan sets `tier = live_house`.

Alternatives: columns on `users` (rejected: mixes billing state into the identity row and every User read); deriving the plan from Stripe on each request (rejected: a network call on every follow).

### Tier table lives in both apps as a constant, checked against Stripe at startup

The tiers, their follow limits (30 / 50 / 100) and monthly prices (0 / 300 / 700 JPY, tax included) are defined by the `components/entity/follow-plan` spec. They are constants in the backend entity and in the frontend, not an RPC: the guest limit sheet needs them without signing in, and the 特商法 表記 page and the Terms of Service print the same prices as static text anyway. To keep the charged amount equal to the shown price, the backend reads the Stripe Price ids for HALL and ARENA from configuration (`STRIPE_FOLLOW_PLAN_HALL_PRICE_ID`, `STRIPE_FOLLOW_PLAN_ARENA_PRICE_ID`) and refuses to start when either is missing or when a Price's `unit_amount`, currency (`jpy`), interval (`month`) or `tax_behavior` (`inclusive`) differs from the entity's table. The frontend has a unit test that its table matches the spec numbers.

### The follow limit is enforced in Follow.Follow under a lock on the fan's users row

`FollowUseCase.Follow` calls `Follow.Follow(user, artist)` as today. In one transaction the store:

1. locks the fan's `users` row (`SELECT … FOR UPDATE`);
2. returns AlreadyExists when the pair exists (before any count, so a repeat follow is never refused);
3. reads the fan's `follow_plans.tier` (no row → LIVE HOUSE) and counts the fan's `followed_artists`; when the count is at or above the tier's limit, fails with FailedPrecondition;
4. counts the fan's `follow_creations` since 00:00 JST today; at 50 or more, fails with ResourceExhausted;
5. inserts the follow (with `create_time = now()`), inserts a `follow_creations` row, deletes the fan's `follow_creations` rows older than 2 days, and records `FOLLOW.created` in the outbox.

The check reads `followed_artists`, `follow_creations` and the fan's `follow_plans.tier`. Every path that writes them for the fan locks the same `users` row first: Follow; Sync, which removes follows and stores the tier in one transaction; Subscribe's first `follow_plans` insert. So two concurrent follows at 29 cannot both pass, and a follow waiting behind a Sync that lowers the tier reads the new tier and the trimmed count. Reading the tier inside the lock, not in the usecase before it, is what closes the gap: a limit read before the lock could be stale by the time the insert runs. `follow_creations(user_id, create_time)` is a new table with an index on both columns; it survives unfollows, so following and unfollowing the same artists repeatedly still counts. FailedPrecondition and ResourceExhausted reach the client unchanged through the existing apperr interceptor; the fan app tells them apart by code.

`followed_artists` gains `create_time timestamptz NOT NULL DEFAULT now()`, returned by `Follow.ListByUser` for the keep order. Existing rows get the migration time; ties are broken by `artist_id`, so the order is still deterministic. The repository maps a foreign-key violation on insert to NotFound (today FailedPrecondition), so the usecase can tell the limit's FailedPrecondition apart without parsing messages.

Alternatives: the per-second rate limiter (rejected: in memory per pod, counts every RPC); counting Follow.Created outbox events (rejected: the relay deletes them); a counter column on users (rejected: needs its own reset logic, a log table with pruning is simpler to reason about).

### Paying uses the in-app Payment Element with an incomplete Subscription

The app already confirms ticket payments with the Payment Element, and the 特商法 final confirmation (quantity, price, renewal, cancellation) must be on the screen where the fan commits, so the plan's payment confirmation sheet is ours, not a hosted Checkout page.

- `FollowPlanService.Subscribe(tier)` → `FollowPlanUseCase.Subscribe` → `FollowPlan.StartSubscription`: creates the Stripe Customer when the FollowPlan has none (metadata `user_id`), then a Subscription with the tier's Price, `payment_behavior=default_incomplete`, `payment_settings.save_default_payment_method=on_subscription`, metadata `user_id`, expanding `latest_invoice.confirmation_secret`. It returns the confirmation secret (proto field `payment_confirmation_secret`). The usecase stores the Customer id on a new FollowPlan row (tier LIVE HOUSE) before answering.
- The sheet mounts the Payment Element with that secret and calls `confirmPayment` with `redirect: 'if_required'`. On success it polls `FollowPlanService.Get` every second for up to 10 seconds until the tier is the one paid for; then, when the sheet was opened from a refused follow, it follows the tapped artist. When 10 seconds pass, it says that the payment went through and the plan will be ready shortly, and does not follow.
- Subscriptions left `incomplete` expire after 23 hours on Stripe's side; Sync ignores `incomplete` and `incomplete_expired`.

### One Sync path from provider notices

The webhook starts `FollowPlanUseCase.Sync(provider_subscription_id)` for `customer.subscription.created`, `.updated` and `.deleted`, which are added to `stripeWebhookEvents`. Sync never trusts the notice payload. It reads the Subscription (`FollowPlan.GetSubscription`) to learn the `user_id` in its metadata, opens a transaction that locks that fan's `users` row, reads the Subscription again inside the lock, maps it, and stores it (`FollowPlan.Upsert`). Holding the lock across the second provider read serializes Syncs of one fan, so the Sync that commits last stored the latest provider state; the lock is held for one Stripe call, well under a second. The mapping:

| Stripe state | FollowPlan |
|---|---|
| `active`, `trialing` | tier from the Price, status `active` |
| `past_due` | tier unchanged, status `payment_failed` |
| `canceled`, `unpaid` | tier LIVE HOUSE, status `active`, period cleared, subscription id cleared |
| `incomplete`, `incomplete_expired` | ignored |
| `cancel_at_period_end = true` | `next_tier = LIVE HOUSE` |
| a Subscription Schedule whose next phase has a smaller Price | `next_tier` = that tier |

A notice for a Subscription that is not the one stored for the user, while the stored one is still active, is logged at error level and left for manual review (see Risks). Stripe Billing is configured to cancel a Subscription after its retries fail, so a failed payment ends as `canceled`.

When the stored tier's limit drops (or the plan ends), Sync, in the same locked transaction, lists the follows (`Follow.ListByUser`), chooses the follows to keep by the FollowPlan entity rule, unfollows the rest with `Follow.Unfollow` (each announces Follow.Removed through the outbox), clears `kept_artist_ids` and upserts the new tier; the transaction commits all of it or none. The store-layer methods therefore take the caller's transaction (the repositories already run in `inTx`). Because Sync recomputes from the provider each time, a redelivered or out-of-order notice converges on the same state.

When the Subscription names a user who no longer exists (the account was deleted while a payment was in flight), Sync ends every Subscription of its Customer (`FollowPlan.EndSubscriptions`) instead of storing anything.

Stripe emits only `subscription_schedule.*` events when a Schedule's future phases are edited, not `customer.subscription.updated`. Rather than subscribing to schedule events, SetTier runs Sync itself after its last provider call (below), and the phase change at the period end emits `customer.subscription.updated`.

### Changing tier: upgrade now, downgrade at period end

`FollowPlanService.SetTier(tier)` → `FollowPlanUseCase.SetTier` → `FollowPlan.ChangeSubscription`:

ChangeSubscription replaces any scheduled change, so a schedule and a pending cancel never coexist. For a bigger tier the charge comes first: when a Schedule is attached, the upgrade updates the Schedule's current phase Price (with the same proration and payment behavior) and drops its later phases; otherwise it updates the Subscription and then clears `cancel_at_period_end`. A declined charge leaves the Schedule or the pending cancel as it was. For the other cases:

- **Bigger tier**: update the Subscription item's Price with `proration_behavior=always_invoice` and `payment_behavior=error_if_incomplete`, so the prorated difference is charged at once to the saved card. A card that needs the fan's authentication or is declined makes the change fail (FailedPrecondition), and the Plan screen points the fan to the billing page to fix the card.
- **Smaller paid tier**: when a pending cancel exists, clear `cancel_at_period_end` first; then, when a Schedule is attached, replace its next phase with the smaller Price, otherwise create a Schedule from the Subscription whose next phase uses it.
- **LIVE HOUSE**: when a Schedule is attached, release it first; then set `cancel_at_period_end = true`.
- **The current tier**: release an attached Schedule and clear `cancel_at_period_end`; with neither, do nothing.

After the provider call, SetTier runs `FollowPlanUseCase.Sync` for the Subscription and then answers, so the Plan screen and the limit sheet see the new tier or the scheduled change at once, and the limit sheet can follow the tapped artist right after an upgrade. Sync remains the only writer of provider state; a Sync failure there is not reported to the fan because the webhook runs Sync again. A LIVE HOUSE fan cannot SetTier to a paid tier (FailedPrecondition); they Subscribe.

### The upgrade is quoted by the payment provider, and the quote time is sent back

The fan is shown what is charged today and at the next renewal before confirming an upgrade. Both come from the payment provider's invoice preview: proration is to the second, and a difference under the provider's minimum charge is carried to the renewal, so the app cannot compute them. The upgrade is then made with the preview's time as the proration time, which makes the charge equal the amount shown ([Stripe, Prorations](https://docs.stripe.com/billing/subscriptions/prorations)). The time travels through the browser, so the server accepts it only between one hour ago and now: a time near the end of the period would make the upgrade almost free.

The quote also carries the time of the next charge, read from the same Subscription as the amounts. The stored `follow_plan.period_end_time` follows a renewal only once the webhook has run Sync, so a sheet that took the date from the plan could show the new period's amounts next to the old period's date.

Rejected: reading the plan again together with the quote, which still shows the old date until the webhook arrives.

Rejected: describing the charge in words ("prorated for the days left"), which leaves the fan confirming a payment without knowing its amount.

### Kept artists are stored on the FollowPlan, applied once

`FollowPlanService.SetKeptArtists(artist_ids)` stores the picks (at most 100 ids; ids the fan does not follow are dropped). The keep rule in the entity spec (picks first, then hype level, then earlier follow) runs only when the limit drops, so picks never take effect early and a stale pick list is cleared after use. The picker on the Plan screen calls SetKeptArtists and then SetTier; when SetTier fails, the stored picks are harmless.

### Billing page

`FollowPlanService.OpenBillingPage()` returns a Stripe Billing Portal session URL for the fan's Customer, with `return_url` = the Plan screen. The portal configuration allows only updating the payment method and viewing invoices (receipts); plan changes and cancellation stay in the app, so the keep picker is never skipped.

### Plan screen values and their sources

| Value | Source |
|---|---|
| current tier, payment failed notice, next tier and its date | `FollowPlanService.Get` → `follow_plan.tier`, `.status`, `.next_tier`, `.period_end_time` |
| follow count, picker list and hype levels | `FollowService.List` |
| picks preselected when the picker reopens | `follow_plan.kept_artist_ids` |
| limits and prices | the tier table constant |
| billing page link | `FollowPlanService.OpenBillingPage` |

The My Artists remaining-follows card and the Discovery pre-check use the follow count from the follow store (FollowService.List) and the limit from `FollowPlanService.Get`. The pre-check in every follow control (Discovery, the Concert page, the concert sheet) only saves a round trip; the server check is the rule, and a FailedPrecondition from Follow opens the same sheet. The guest cap of 30 lives in the follow store's guest path, so every control shares it.

### RPC surface (proto, `rpc.follow_plan.v1`)

Named per the `rpc-design` skill: `Get()`, `Subscribe(tier)`, `SetTier(tier)`, `SetKeptArtists(artist_ids)`, `OpenBillingPage()`. Entity `entity/v1/follow_plan.proto`: `FollowPlan` (`tier`, `status`, `next_tier`, `period_end_time`, `kept_artist_ids`), enums `FollowPlanTier` and `FollowPlanStatus`. Provider ids are not exposed to the fan.

### Quiet artists are checked weekly

`skipSearch` gains a check after the 14-day discovery window: when `last_find_time` is NULL or older than 30 days, the ConcertSearch counts as fresh for 7 days instead of the configured TTL. Both numbers are configuration with these defaults (`GCP_GEMINI_SEARCH_QUIET_AFTER=720h`, `GCP_GEMINI_SEARCH_QUIET_TTL=168h`) because the existing TTL is configuration too. An artist never searched is still searched on its first follow. The stale "prod sets 72h" comment in `config.go` is corrected to 96h.

### Account deletion ends the plan

UserUseCase.Delete's removal, before its blocker re-check and `User.Delete` (which stay one atomic step, as the living spec requires), when the FollowPlan has a `provider_customer_id`, ends every Subscription of that Customer that has not ended (`FollowPlan.EndSubscriptions`: list the Customer's Subscriptions with `status=all`, cancel each non-ended one now with `prorate=false`, no refund), before `User.Delete`. Keying on the Customer rather than the stored subscription id also ends a payment not yet reported by Sync and a second Subscription from two tabs. It is one more step of the existing durable removal, so Unavailable and DeadlineExceeded are retried for up to 24 hours like the other steps, and a retry finds them already ended. The `follow_plans` row goes with the User (ON DELETE CASCADE). Stripe then sends `customer.subscription.deleted`; Sync finds no User, ends nothing more, and acknowledges it.

### Persistent settings in cloud-provisioning

- **Product and Prices** for HALL and ARENA, and the **Billing Portal configuration**, are new Pulumi dynamic resources next to `webhook-endpoint.ts`, over the Stripe API (`/v1/products`, `/v1/prices`, `/v1/billing_portal/configurations`). Prices are immutable at Stripe, so a changed amount replaces the Price resource. Their ids are exported into the backend's configuration for each environment.
- **Webhook events**: add the three `customer.subscription.*` events to `stripeWebhookEvents`.
- **By hand**: the failed subscription payment settings (Smart Retries, then cancel the subscription; email customers about failed payments). Stripe exposes these only in the Dashboard (Billing → Revenue recovery); there is no API object for them. The live account, which charges fans after the switch to live mode, needs all three. A sandbox needs only the retry and cancellation settings, because Stripe does not email customers from a sandbox. The runbook records them.
- The API key Pulumi uses (`stripeWebhookAdminKey`) must be allowed to write Products, Prices and Billing Portal configurations; the task checks its permissions and widens them if needed.
- **Implementation finding (2026-12-07, task 2.1).** `stripeWebhookAdminKey` is a restricted key that gets 403 on Products, Prices and Billing Portal configurations in both sandboxes, and widening a restricted key is a Dashboard-only step. The prod stack's `stripeSecretKey` is a secret key (`sk_test_…`) and the program already uses it for the payment method domain and wallet settings, so the follow plan resources use it too, in the prod stack only. The dev stack's `stripeSecretKey` is restricted (Products read only), so dev gets none of them while it is stopped; `docs/runbooks/stripe-follow-plans.md` says how to add them when dev runs again.
- **Billing Portal configuration id.** A configuration created through the API is not the account default, so the billing page session must name it: the backend also reads `STRIPE_FOLLOW_PLAN_BILLING_PORTAL_CONFIGURATION_ID`, and fails to start without it like the Price ids.
- **ConfigMap ids after the prod `pulumi up`.** The ids exist only after the owner's prod `pulumi up`, so the ConfigMap values (task 2.5) go in a second cloud-provisioning PR after it, before the backend PR merges.
- **Which processes need the ids.** Every API deployment that has the Stripe key (fan, admin, organizer, reception; each runs every listener) builds the full adapter, reads both Prices at startup and requires the three `STRIPE_FOLLOW_PLAN_*` settings; all of them read the one `fan-api-config` ConfigMap, so the second cloud-provisioning PR changes only `overlays/prod/fan-api/configmap.env`. The workflow worker, which only ends a removed fan's subscriptions, uses an ender that needs the Stripe key alone, so it has no follow plan settings and the Stripe sandbox E2E still starts it with the key only. A Price check that Stripe does not answer does not stop startup; StartSubscription and a change to a paid tier run it before charging.
- **Tier of a replaced Price.** Every plan Price carries the metadata `follow_plan_tier` (`hall`, `arena`). GetSubscription takes the tier from it when the subscription's Price, or the Price a Schedule moves to next (read with the phase Prices expanded), is not a configured id, so a subscriber left on a Price that a price change replaced keeps their tier and their notices take effect. A subscription with no fan in its metadata, or on a Price with neither, is NotFound and its notice is acknowledged without effect.
- **One payment per fan.** Subscribe runs under the fan's users-row lock, so a repeated tap reuses the customer the first call stored. StartSubscription then looks at that customer's subscriptions: a paid one whose notice has not arrived refuses the new payment (FailedPrecondition; the app waits for the paid tier), a pending one at the same tier is returned again, and a pending one at another tier or an unpaid one (Stripe would revive it if its open invoice were paid) is ended first. Sync still only reports a second paid subscription for manual review, which these checks keep from arising.
- **Upgrade order.** A Schedule update cannot refuse an incomplete payment, so an upgrade first releases an attached Schedule (with the current tiers only one in its last phase, where releasing changes nothing) and then charges through the Subscription with `error_if_incomplete`.
- **Two-call changes.** Withdrawing a scheduled end and then scheduling Hall, or releasing a Schedule and then scheduling the end, takes two Stripe calls; when the second fails the first is put back. SetTier makes the change under the fan's users-row lock, so two changes of one fan never overlap, and changes from the tier Stripe holds, read under that lock, because the stored plan is updated by Sync only after the previous change released the lock.

## Risks / Trade-offs

- [Two tabs both pay before either notice arrives, leaving two active Subscriptions] → Sync logs it at error level and keeps the first; the owner cancels and refunds the second from the Stripe Dashboard. Account deletion ends both. Acceptable with no users and an upgrade path that is one sheet.
- [Sync holds a users-row lock during one Stripe call] → a follow by the same fan waits for at most that call; Syncs are rare (a few per fan per month).
- [SetTier's own Sync fails after a downgrade was scheduled] → editing a Schedule's next phase sends only `subscription_schedule.*`, which the webhook does not take, so the FollowPlan may show no next tier until the period ends; the downgrade still happens then and Sync applies the stored picks. Rare (a provider read or database failure right after a successful provider call); the fan can choose the smaller plan again, which runs Sync again. Found in the proto review (2026-12-07).
- [Stripe notice delayed beyond 10 seconds after payment] → the sheet says the plan will be ready shortly; the follow is not made, and the fan taps again.
- [A fan already above 30 (production has one at 67)] → their follows stay; they cannot add more until below the limit. No migration unfollows anyone.
- [Static tier table drifts from Stripe] → the backend refuses to start on a mismatch; the frontend table is unit-tested against the spec numbers.
- [Sync unfollows many artists in one transaction] → at most 70 rows (100 → 30); well within one transaction.
- [Quiet artists' new concerts reach fans up to 7 days later] → agreed with the owner on 2026-12-07; artists with a recent find keep the 96h window.

## Migration Plan

1. Proto PR, Release, BSR generation.
2. Backend: migrations add `followed_artists.create_time`, `follow_creations` and `follow_plans` (applied to prod on merge). The follow limit goes live with this merge; the owner's 67-follow account keeps its follows.
3. cloud-provisioning: Products, Prices, Billing Portal configuration, webhook events, backend price configuration; manual failed-payment settings in both sandboxes. The backend's startup check needs the price configuration, so this merges before the backend PR that adds the check.
4. Frontend.
5. Rollback: the backend change can be reverted without data loss; `follow_plans` rows remain and are ignored by the old code.
