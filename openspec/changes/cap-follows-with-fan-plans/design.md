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

`FollowUseCase.Follow` reads the fan's limit (`FollowPlan.GetByUserID`; NotFound → LIVE HOUSE) and passes it to `Follow.Follow(user, artist, limit)`. In one transaction the store:

1. locks the fan's `users` row (`SELECT … FOR UPDATE`);
2. returns AlreadyExists when the pair exists (before any count, so a repeat follow is never refused);
3. counts the fan's `followed_artists`; when the count is at or above the limit, fails with FailedPrecondition;
4. counts the fan's `follow_creations` since 00:00 JST today; at 50 or more, fails with ResourceExhausted;
5. inserts the follow (with `create_time = now()`), inserts a `follow_creations` row, deletes the fan's `follow_creations` rows older than 2 days, and records `FOLLOW.created` in the outbox.

The rows that a check reads are created only by this path (`followed_artists`, `follow_creations`), and every path that changes them for the fan (Follow, and Sync's unfollow step below) locks the same `users` row first, so two concurrent follows at 29 cannot both pass. `follow_creations(user_id, create_time)` is a new table with an index on both columns; it survives unfollows, so following and unfollowing the same artists repeatedly still counts. FailedPrecondition and ResourceExhausted reach the client unchanged through the existing apperr interceptor; the fan app tells them apart by code.

`followed_artists` gains `create_time timestamptz NOT NULL DEFAULT now()`. Existing rows get the migration time; ties are broken by `artist_id`, so the order is still deterministic.

Alternatives: the per-second rate limiter (rejected: in memory per pod, counts every RPC); counting Follow.Created outbox events (rejected: the relay deletes them); a counter column on users (rejected: needs its own reset logic, a log table with pruning is simpler to reason about).

### Paying uses the in-app Payment Element with an incomplete Subscription

The app already confirms ticket payments with the Payment Element, and the 特商法 final confirmation (quantity, price, renewal, cancellation) must be on the screen where the fan commits, so the plan's payment confirmation sheet is ours, not a hosted Checkout page.

- `FollowPlanService.Subscribe(tier)` → `FollowPlanUseCase.Subscribe` → `FollowPlan.StartSubscription`: creates the Stripe Customer when the FollowPlan has none (metadata `user_id`), then a Subscription with the tier's Price, `payment_behavior=default_incomplete`, `payment_settings.save_default_payment_method=on_subscription`, metadata `user_id`, expanding `latest_invoice.confirmation_secret`. It returns the confirmation secret (proto field `payment_confirmation_secret`). The usecase stores the Customer id on a new FollowPlan row (tier LIVE HOUSE) before answering.
- The sheet mounts the Payment Element with that secret and calls `confirmPayment` with `redirect: 'if_required'`. On success it polls `FollowPlanService.Get` every second for up to 10 seconds until the tier is the one paid for; then, when the sheet was opened from a refused follow, it follows the tapped artist. When 10 seconds pass, it says that the payment went through and the plan will be ready shortly, and does not follow.
- Subscriptions left `incomplete` expire after 23 hours on Stripe's side; Sync ignores `incomplete` and `incomplete_expired`.

### One Sync path from provider notices

The webhook starts `FollowPlanUseCase.Sync(provider_subscription_id)` for `customer.subscription.created`, `.updated` and `.deleted`, which are added to `stripeWebhookEvents`. Sync never trusts the notice payload: it reads the Subscription (`FollowPlan.GetSubscription`), maps it, and stores it (`FollowPlan.Upsert`, keyed by the `user_id` in the Subscription's metadata):

| Stripe state | FollowPlan |
|---|---|
| `active`, `trialing` | tier from the Price, status `active` |
| `past_due` | tier unchanged, status `payment_failed` |
| `canceled`, `unpaid` | tier LIVE HOUSE, status `active`, period cleared, subscription id cleared |
| `incomplete`, `incomplete_expired` | ignored |
| `cancel_at_period_end = true` | `next_tier = LIVE HOUSE` |
| a Subscription Schedule whose next phase has a smaller Price | `next_tier` = that tier |

A notice for a Subscription that is not the one stored for the user, while the stored one is still active, is logged at error level and left for manual review (see Risks). Stripe Billing is configured to cancel a Subscription after its retries fail, so a failed payment ends as `canceled`.

When the stored tier's limit drops (or the plan ends), Sync locks the fan's `users` row, lists the follows (`Follow.ListByUser`), chooses the follows to keep by the FollowPlan entity rule, unfollows the rest with `Follow.Unfollow` (each announces Follow.Removed) and clears `kept_artist_ids`, in that one transaction. Because Sync recomputes from the provider each time, a redelivered or out-of-order notice converges on the same state.

### Changing tier: upgrade now, downgrade at period end

`FollowPlanService.SetTier(tier)` → `FollowPlanUseCase.SetTier` → `FollowPlan.ChangeSubscription`:

- **Bigger tier**: update the Subscription item's Price with `proration_behavior=always_invoice` and `payment_behavior=error_if_incomplete`, so the prorated difference is charged at once to the saved card. A card that needs the fan's authentication or is declined makes the change fail (FailedPrecondition), and the Plan screen points the fan to the billing page to fix the card.
- **Smaller paid tier**: a Subscription Schedule from the current Subscription whose next phase uses the smaller Price.
- **LIVE HOUSE**: `cancel_at_period_end = true`.
- **The current tier while a smaller one is scheduled**: release the Schedule or set `cancel_at_period_end = false`.

SetTier answers after the provider call; the FollowPlan changes when Sync applies the resulting notice, so there is one writer of provider state. A LIVE HOUSE fan cannot SetTier to a paid tier (FailedPrecondition); they Subscribe.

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

The My Artists remaining-follows card and the Discovery pre-check use the follow count from the follow store (FollowService.List) and the limit from `FollowPlanService.Get`. The Discovery pre-check only saves a round trip; the server check is the rule, and a FailedPrecondition from Follow opens the same sheet.

### RPC surface (proto, `rpc.follow_plan.v1`)

Named per the `rpc-design` skill: `Get()`, `Subscribe(tier)`, `SetTier(tier)`, `SetKeptArtists(artist_ids)`, `OpenBillingPage()`. Entity `entity/v1/follow_plan.proto`: `FollowPlan` (`tier`, `status`, `next_tier`, `period_end_time`, `kept_artist_ids`), enums `FollowPlanTier` and `FollowPlanStatus`. Provider ids are not exposed to the fan.

### Quiet artists are checked weekly

`skipSearch` gains a check after the 14-day discovery window: when `last_find_time` is NULL or older than 30 days, the ConcertSearch counts as fresh for 7 days instead of the configured TTL. Both numbers are configuration with these defaults (`GCP_GEMINI_SEARCH_QUIET_AFTER=720h`, `GCP_GEMINI_SEARCH_QUIET_TTL=168h`) because the existing TTL is configuration too. An artist never searched is still searched on its first follow. The stale "prod sets 72h" comment in `config.go` is corrected to 96h.

### Account deletion ends the plan

UserUseCase.Delete's removal ends a paid plan (`FollowPlan.EndSubscription`: cancel the Subscription now, `prorate=false`, no refund) before `User.Delete`; a failure stops the removal with that code, and a retried Delete finds the Subscription already ended. The `follow_plans` row goes with the User (ON DELETE CASCADE). Stripe sends `customer.subscription.deleted` afterwards; Sync finds no User and acknowledges it.

### Persistent settings in cloud-provisioning

- **Product and Prices** for HALL and ARENA, and the **Billing Portal configuration**, are new Pulumi dynamic resources next to `webhook-endpoint.ts`, over the Stripe API (`/v1/products`, `/v1/prices`, `/v1/billing_portal/configurations`). Prices are immutable at Stripe, so a changed amount replaces the Price resource. Their ids are exported into the backend's configuration for each environment.
- **Webhook events**: add the three `customer.subscription.*` events to `stripeWebhookEvents`.
- **By hand**: the Subscriptions "Manage failed payments" settings (Smart Retries, then cancel the subscription; email customers about failed payments). Stripe exposes these only in the Dashboard (Settings → Billing → Subscriptions and emails); there is no API object for them. Set them once per Stripe account (dev sandbox and the prod sandbox) and record that in the runbook.
- The API key Pulumi uses (`stripeWebhookAdminKey`) must be allowed to write Products, Prices and Billing Portal configurations; the task checks its permissions and widens them if needed.

## Risks / Trade-offs

- [Two tabs both pay before either notice arrives, leaving two active Subscriptions] → Sync logs it at error level and keeps the first; the owner cancels and refunds the second from the Stripe Dashboard. Acceptable with no users and an upgrade path that is one sheet.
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
