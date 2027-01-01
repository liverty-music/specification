## Context

See proposal.md for the motivation. What exists today, read on 2027-01-01:

- The fan API limits requests per User and per client address, in the memory of each process.
- Three limits on effects exist, also in memory (`slidingWindowLimiter`): verification codes per User, passkey recovery per address and client, sign-in links per Organizer. A deployment empties them, and each instance counts for itself.
- `follow_creations` already limits new follows per User and day in the database, under the User's row lock.
- Paid plans are on sale in production: the payment mode there is live.
- The daily concert search takes every followed artist whose search is due, in one run.

Measured in production:

| What | Value | Source |
|---|---|---|
| Searches that succeeded, 2026-12-12 to 2027-01-01 | 433, about 21 a day | PostHog `$ai_generation` |
| Google Search queries per successful search, same days | 862 / 433 = 2.0 | the same events |
| Cost per successful search while the free queries last | about ¥2.3 (¥997 for 2026-12-12 to 12-31) | billing export |
| New artists in the busiest hour of the last 30 days | 254 | `artists.id` (UUIDv7) |

## Goals / Non-Goals

**Goals:** nobody can use up, by calls the request limit allows, an email reputation, a monthly budget, a queue or a card check that all fans share. Ordinary use never meets a limit.

**Non-Goals:**

- Protection of the sign-up against automated accounts. It is an open decision of the owner in `prepare-production-for-public-launch`. The limits for the whole product hold whatever the number of accounts; the limits per User do not.
- The limit per client address at the edge, the number of instances, and alerts on spending and emails: `prepare-production-for-public-launch`.
- A limit on holding tickets: `guard-ticket-sales-against-misuse`.
- Moving the registration of similar artists out of the call (liverty-music/backend#1214). This change bounds it.

## Decisions

### 1. One entity counts every limited effect

Table `limited_actions`: `id` (UUIDv7, primary key), `action`, `subject`, `user_id` (null unless the subject is a User; foreign key, on delete cascade), `amount`, `create_time`, with an index on (`action`, `subject`, `create_time`). `LimitedActionRepository.Record(ctx, action, subject, amount, limits...)` takes a transaction-scoped advisory lock on (`action`, `subject`), sums the amounts within each limit's time, and inserts and returns how much more fits, or fails with ResourceExhausted. The rule whether an amount fits is a pure function of the entity package.

- **Lock**: every path that inserts for a subject takes the same advisory lock, so nothing is let through between the sum and the insert.
- **Email and client addresses** are stored as an HMAC-SHA-256 with a key derived from a secret the process already has, so the table names nobody.
- **Removal**: the existing daily maintenance deletes rows older than 48 hours. The longest limit is 24 hours.
- The three in-memory limiters move to it and `slidingWindowLimiter` is removed. `follow_creations` stays: it counts calendar days and is written with the follow under the User's lock, which a second mechanism would not make simpler.

Alternatives: a limiter per case in memory (a deployment empties it, and production is about to run several instances); Redis or Valkey (another service to run for a few writes a minute).

### 2. Where Record runs

Record always runs before the effect and in its own transaction. An effect that fails after Record stays counted, which `EmailVerification.Create` already requires for its limit of 3 in 10 minutes ("counting those that failed for another reason"). `Create` records for the User first and for the address second, so a User whose limit is used up cannot use up the limit of an address. A search that a follow starts is recorded in `SearchNewConcerts`, after the checks that may skip it, because an Artist an Organizer represents never gets a ConcertSearch and every follow of it would count. A discovery that tracking starts is recorded once per artist, in a step of its own between the one that finds the series and the one that calls `SearchPublishedSales`. Only the last of these is tried up to 3 times, so the tries count as one; the cost of failed calls is part of the ¥2.3 in decision 3. That is the safe side: a failed search or payment may have cost money too.

### 3. The numbers

| Action | Counted for | Limit | Why this number |
|---|---|---|---|
| VerificationEmail | address | 3 in 60 minutes | the same as passkey recovery has |
| VerificationEmail | User | 3 in 10 minutes, 10 in 24 hours | the first exists; the second is an estimate |
| SearchStartedByFan | product | 20 in 24 hours | see below |
| ArtistRegistration | product | 1,500 in 60 minutes | the look-ups start one per second and an artist needs two, so 1,800 artists an hour is the most they work off; the busiest hour so far had 254 |
| PaymentAttempt | User | 20 in 24 hours | an estimate: a fan who enters ten lotteries in a day and has a card declined a few times stays below it |

**Searches.** Both daily runs and the searches fans start add up to at most 40 + 10 + 20 = 70 a day, 2,100 in 30 days. At ¥2.3 that is about ¥4,800, below the monthly spending limit of ¥5,500, and at 2.0 queries about 4,200 queries, below the 5,000 a month Google gives free ("5,000 free search queries per month ... then $14 per 1,000", ai.google.dev, Grounding with Google Search, Pricing). Beyond the free queries a search costs about ¥6.5, so the two limits are close together. 70 is more than three times today's 21 a day.

When more artists are followed than the limits serve, each waits longer for its next search. The log line of the daily run shows it. Raising the numbers then needs a higher monthly spending limit, which the owner sets.

Retries of one search for a busy service are not counted: a refused call costs nothing. A call that times out may be billed; 769 calls failed in the measured period, and the ¥2.3 above already holds their cost.

### 4. The order of the daily runs

`cmd/job/concert-discovery` and `cmd/job/sales-phase-discovery` read the followed artists with their last search time and sort: never searched first, then oldest first. For concerts the search time is set when a search begins, so a failing artist moves to the end. A ticket sale search records only its success today, and an artist whose search always fails would stay first every day and use up the 10 searches, or stop the run after 3 failures. `TicketSaleSearch` therefore gets a try time, set before the search (`ticket_sale_searches.try_time`; `search_time` becomes nullable), and the run sorts by it. The job stops when it has started the configured number of searches. `SearchNewConcerts` therefore tells its caller whether it started one. A weekly rhythm of quiet artists stays as it is; the limit spreads the peaks that backend#864 describes.

### 5. Payments

- `AuthorizeCard` (three) and `Subscribe` record a PaymentAttempt after all other checks and before they call Stripe.
- Stripe sends `payment_intent.payment_failed`. The webhook finds the User from the PaymentIntent's `user_id` metadata, or, for an invoice, from `follow_plans.provider_customer_id`, and starts the workflow `record-declined-payment` with the event id in its workflow id. Whether the payment is a renewal is read from the invoice's billing reason: only `subscription_create` counts.
- `FollowPlan.EndPendingSubscription` cancels a Stripe subscription only while it is `incomplete`. `EndSubscriptions` is not used, because it also removes the customer's email address.
- This comes on top of Stripe's own protection. Its guide recommends rate limits in the payment flow after sign-in as well (docs.stripe.com/disputes/prevention/card-testing).

Alternatives: our own CAPTCHA (Stripe shows one when it suspects a payment); Radar rules on velocity (a paid plan, and outside the code).

Not covered: the payment of an upgrade from Hall to Arena. Only a fan who already pays gets there.

### 6. Subscribe without a lock during the call

`Subscribe` checks the fan and the plan, then starts the workflow `start-follow-plan`, ordered by User id (`InOrderOf`), and waits for it as `SetTier` does (`awaitForCaller`). The workflow creates or reuses the customer, stores its id, sets the email and starts the subscription. It returns the subscription's id, not the payment secret, because results of workflows are stored; `Subscribe` then reads the secret from Stripe.

The step of `ApplyEmailChange` that sets the customer's email goes into the same order of the same User, so the later email wins without a database lock. The implementation first lists every transaction in `internal/usecase` whose body calls an external port, and treats each the same way; reading the code found these two.

`Sync`, `SetTier` and `StopRenewal` stay in the order of their subscription and store under the User's lock, which no longer spans a call. A plan can become active in the moment between the second reading and the call to Stripe; the subscription started then waits for a payment nobody makes and lapses.

Alternative: put every change of a FollowPlan in the order of the User. A notice from Stripe names a subscription, and the order of the running workflows would change with the release. Alternative: idempotency keys at Stripe without an order. Two calls at once would still create two subscriptions to pay.

### 7. Calls that change something

Methods that only read get `option idempotency_level = NO_SIDE_EFFECTS` in the proto. The interceptor reads it from the method's specification and counts every other method, so a forgotten marker limits a read rather than freeing a write. The second bucket per User lives in memory beside the first: it protects queues from bursts, and a count that starts again after a deployment does no harm. The app's transport keeps using POST; it does not turn on GET for these methods.

`ArtistService.Search` and `ListSimilar` register artists today. They are marked as reading all the same, because a fan types and taps often; the limit on ArtistRegistration covers what they write.

### 8. Push addresses

The accepted hosts are `fcm.googleapis.com`, `*.push.apple.com`, `updates.push.services.mozilla.com` and `*.notify.windows.com`. One function of the entity package parses the address and gives the device family or refuses it; both the RPC and `DeviceFamily` use it. Apple documents `*.push.apple.com`, and Microsoft asks senders to check that the domain is `notify.windows.com`. The other two are the hosts the code recognises today; the first task confirms them against the stored subscriptions.

The eleventh subscription: `Create` locks the User's row, upserts, and deletes all but the newest 10 in the same transaction.

### 9. Sizes

`connecthttp.WithReadMaxBytes(256 KiB)` for the fan API, and one `http.MaxBytesReader` around every handler of the webhook server with 1 MiB. Both counts are far above what is sent: the longest field of a fan request has 2,048 characters. A task measures the largest notice Stripe has sent before the limit goes live. The organizer API keeps its limit, because it takes other data.

### 10. Delivery

- **Preview:** no. No screen changes, and the limits are verified by tests against PostgreSQL and by the Stripe Sandbox E2E.
- **Approval before archive:** yes. The change touches how a paid plan starts, which is live.

## Risks / Trade-offs

- [A limit for the whole product can be used up by one caller, and then others wait] → It only delays: a search waits for a daily run, and a new artist for the next hour. The admin is told, and the edge limit per address stops a single source.
- [A fan meets the limit on payments while trying real cards] → 20 in 24 hours leaves about ten declined cards. Support can see the count.
- [Several people behind one address] → No new limit counts per client address.
- [The estimates are wrong] → Every number is configuration. The access log shows each refusal, and the first weeks after the launch are looked at (task 4.2).
- [A browser with another push service, such as a fork of Chrome] → It cannot get notifications. The first task lists the hosts in use.

## Migration Plan

1. Proto Release with the maximum lengths and the markers. Old clients keep working.
2. Backend migration: the new table. It applies on merge, before the release uses it.
3. Backend release. From then on no subscription with another host can be stored. Those stored before, if task 2.1 finds any, are deleted by a second migration, merged after the rollout (task 3.7).
4. Stripe event added in cloud-provisioning after the backend release that handles it, so no notice arrives unhandled.

Rollback: the previous backend version ignores the table. Workflows of the new names that are still running need the version that knows them, as in every release.
