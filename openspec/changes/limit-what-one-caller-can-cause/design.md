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
| Followed artists | 173, of which 18 have ended their activity and are never searched | database |
| Of the artists searched: found in the last 14 days / found 14 to 30 days ago / quiet | 43 / 20 / 91 | `concert_searches` |
| Searches by what started them, 2026-12-12 to 2027-01-01 | daily run 20 a day on average, 91 on the busiest day; first follow 16 in all; ticket sales 15 in all | PostHog `concert.search.completed`, `ticket_sale.search.completed` |
| New artists in the busiest hour of the last 30 days | 254 | `artists.id` (UUIDv7) |
| Calls of one person's browser, last 21 days | at most 9 in 1 second, 14 in 10 seconds, 42 in 1 minute; calls that change something: at most 11 in 1 minute, 83 in a day | access log, without load tests and scripts |
| Longest artist name | 46 characters | database |
| Push subscriptions | at most 3 per User, all on `fcm.googleapis.com`, addresses of at most 188 characters | database |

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
- **Removal**: the existing daily maintenance deletes rows older than 30 days, the longest limit.
- The three in-memory limiters move to it and `slidingWindowLimiter` is removed. `follow_creations` stays: it counts calendar days and is written with the follow under the User's lock, which a second mechanism would not make simpler.

Alternatives: a limiter per case in memory (a deployment empties it, and production is about to run several instances); Redis or Valkey (another service to run for a few writes a minute).

### 2. Where Record runs

Record always runs before the effect and in its own transaction. An effect that fails after Record stays counted, which `EmailVerification.Create` already requires for its limit of 3 in 10 minutes ("counting those that failed for another reason"). `Create` records for the User first and for the address second, so a User whose limit is used up cannot use up the limit of an address. A search that a follow starts is recorded in `SearchNewConcerts`, after the checks that may skip it, because an Artist an Organizer represents never gets a ConcertSearch and every follow of it would count. A discovery that tracking starts is recorded once per artist, in a step of its own between the one that finds the series and the one that calls `SearchPublishedSales`. Only the last of these is tried up to 3 times, so the tries count as one; the cost of failed calls is part of the ¥2.3 in decision 4. That is the safe side: a failed search or payment may have cost money too.

### 3. The numbers

| What | Limit | Basis |
|---|---|---|
| VerificationEmail per address | 3 in 60 minutes | the same as passkey recovery has |
| VerificationEmail per User | 3 in 10 minutes, 10 in 24 hours | the first exists; the second is an estimate: three full tries of the first |
| Daily concert run | 40 searches | measured: decision 4 |
| Daily ticket sale run | 10 searches | measured: at most 2 a day so far; a series is searched every 10 days, so 10 a day serve 100 artists with tracked concerts |
| SearchStartedByFan, whole product | 600 in 30 days | what the monthly budget leaves: decision 4 |
| ArtistRegistration, whole product | 1,500 in 60 minutes | the look-ups start one per second and an artist needs two, so 1,800 artists an hour is the most they work off; six times the busiest hour |
| PaymentAttempt per User | 20 in 24 hours | an estimate: ten lottery entries and as many repeated ones |
| Requests per signed-in fan | 10 a second, burst 100 | measured: 7 times the busiest 10 seconds of a person; the merge at sign-up sends 60 calls at once |
| PushSubscription per User | 10 | measured: 3 times the most a User has |
| Request, notice from Stripe | 256 KiB, 1 MiB | far above the longest text of 2,048 characters; the largest notice is measured in task 2.1 |
| Name search | 100 characters | measured: twice the longest artist name |

The estimates have no measurement, because the product has no ordinary users yet. Every number is configuration, and the first weeks after the launch are looked at (task 3.6).

### 4. Searches: the interval decides how many are needed

An artist is due for a search when the rules that exist say so: 96 hours after the last one, 7 days when it is quiet (no find in 30 days), and not within 14 days of a find. With the measured mix of artists this needs, for each day,

43 / 14 + 20 / 4 + 91 / 7 = 21 searches for 154 artists, or 0.137 per artist.

The production average of 20 a day confirms it, and a simulation of the daily run over 240 days gives the third column below within a day. What the limit of 40 a day then means, and what searching without a delay would cost (¥2.3 a search, about ¥6.6 beyond the 5,000 free queries of a month, for the daily run alone):

| Artists followed | Searches needed a day | With the limit of 40, each interval grows by | Without a limit, a month |
|---|---|---|---|
| 173 (today) | 21 | 0 days | ¥1,500 |
| 290 | 40 | 0 days | ¥2,800 |
| 500 | 69 | 5 days | ¥4,700 |
| 1,000 | 137 | 17 days | ¥17,000 |
| 2,000 | 275 | 42 days | ¥44,000 |

**The budget.** 40 + 10 searches a day are 1,500 in 30 days, and fans' actions add at most 600: 2,100 searches, about ¥4,800 of the ¥5,500 and 4,200 of the 5,000 free queries ("5,000 free search queries per month ... then $14 per 1,000", ai.google.dev, Grounding with Google Search, Pricing). One day has at most 650 searches, below the "default daily cap of 1,500 grounded API requests per day" of the same page. So the monthly spending limit, which stops every search until the next month, is not reached.

**Why fans' searches are counted over 30 days.** Each artist has one follower in 141 of 173 cases, so a new fan with 25 follows needs up to 25 searches. A limit of 20 a day would be used up by the first new fan of a day. New fans come in bursts, and the money is counted by the month. One account can follow 50 new artists a day, so it needs 12 days to use up the 600. New artists then wait for the daily run.

**The order.** The run sorts by the time since when an artist is due. Under load every artist then waits the same number of days longer, an active artist is still searched sooner than a quiet one, and nobody can push others back by following new artists. Taking never-searched artists first would let 40 new follows a day stop every other search. `FollowRepository.ListAll` also returns the time of the oldest present follow, and the new `ConcertSearchRepository.ListByArtists` reads the searches at once. The time since when a search is due is a pure function of ConcertSearch beside `IsFresh`, and `SearchNewConcerts` decides by it whether to skip, so the order and the skip cannot disagree. `SearchNewConcerts` tells its caller whether it started a search.

Ticket sale searches are few, so their run only shuffles the artists. Sorting them would need a second time in the database, because a failed search is not recorded and a failing artist would stay first every day.

The log line of the daily run shows how many artists are left and how long the first has been due. When artists are left for a week, the owner decides between a higher budget and longer intervals. `measure-official-page-change-detection` examines how to search less often for the same result.

Retries of one search for a busy service are not counted: a refused call costs nothing. A call that times out may be billed; 769 calls failed in the measured period, and the ¥2.3 above already holds their cost.

### 5. Payments

`AuthorizeCard` (three) and `Subscribe` record a PaymentAttempt after all other checks and before they call Stripe. This stops an account that starts payment after payment.

It does not count the cards that are tried on one payment. The fan app uses Stripe's Payment Element, for which Stripe has "many automated and manual controls in place to mitigate card testing, including rate limiters, AI models, CAPTCHA triggers, ongoing reviews, and so on" (docs.stripe.com/disputes/prevention/card-testing). Counting declined cards ourselves would need another webhook event, a workflow and a way to end a pending subscription, to repeat what Stripe does with more information than we have.

Alternatives: our own CAPTCHA (Stripe shows one when it suspects a payment); Radar rules on velocity (a paid plan, and outside the code).

### 6. Subscribe without a lock during the call

`Subscribe` checks the fan and the plan, then starts the workflow `start-follow-plan`, ordered by User id (`InOrderOf`), and waits for it as `SetTier` does (`awaitForCaller`). The workflow creates or reuses the customer, stores its id, sets the email and starts the subscription. It returns the subscription's id, not the payment secret, because results of workflows are stored; `Subscribe` then reads the secret from Stripe.

The step of `ApplyEmailChange` that sets the customer's email goes into the same order of the same User, so the later email wins without a database lock. The implementation first lists every transaction in `internal/usecase` whose body calls an external port, and treats each the same way; reading the code found these two.

`Sync`, `SetTier` and `StopRenewal` stay in the order of their subscription and store under the User's lock, which no longer spans a call. A plan can become active in the moment between the second reading and the call to Stripe; the subscription started then waits for a payment nobody makes and lapses.

Alternative: put every change of a FollowPlan in the order of the User. A notice from Stripe names a subscription, and the order of the running workflows would change with the release. Alternative: idempotency keys at Stripe without an order. Two calls at once would still create two subscriptions to pay.

### 7. Requests

The limit per signed-in fan is 100 a second today, which lets one account keep the small production database busy. It becomes 10 a second with a burst of 100. Only the two defaults change. The limit for guests stays, because several guests share an address and the nightly load test sends its calls as guests.

Alternative: a second, lower limit for calls that change something. It would need a marker on every reading method of every service, and would not help against reading, which costs the database more than most changes.

### 8. What the protection is worth

| Protection | Without it | What it adds |
|---|---|---|
| Emails, searches, payment starts | the email service suspends the account, the searches stop for a month, the payment provider rates the account as risky: each hits every fan | one table and one operation, which also replace three limiters in memory |
| Order of the daily run | an artist is not searched for weeks when others push in | one sort |
| New artists | the look-ups fall behind by hours | one more call of the same operation |
| Requests per fan | one account slows the database for all | two numbers |
| Push addresses | the backend sends requests to an address a caller chose | one function that exists in two places today |
| Sizes | a few large requests use up the memory | one setting per server and a length per field |
| No lock during a call | a slow payment provider blocks the fan API, whose pool has 10 connections | one workflow, built like the one of `SetTier` |

Left out because they add more than they protect: counting declined cards, a second limit for changes, and a try time for ticket sale searches.

### 9. Push addresses

The accepted hosts are `fcm.googleapis.com`, `*.push.apple.com`, `updates.push.services.mozilla.com` and `*.notify.windows.com`. One function of the entity package parses the address and gives the device family or refuses it; both the RPC and `DeviceFamily` use it. Apple documents `*.push.apple.com`, and Microsoft asks senders to check that the domain is `notify.windows.com`. The other two are the hosts the code recognises today; the first task confirms them against the stored subscriptions.

The eleventh subscription: `Create` locks the User's row, upserts, and deletes all but the newest 10 in the same transaction.

### 10. Sizes

`connecthttp.WithReadMaxBytes(256 KiB)` for the fan API, and one `http.MaxBytesReader` around every handler of the webhook server with 1 MiB. Both counts are far above what is sent: the longest field of a fan request has 2,048 characters. A task measures the largest notice Stripe has sent before the limit goes live. The organizer API keeps its limit, because it takes other data.

### 11. Delivery

- **Preview:** no. No screen changes, and the limits are verified by tests against PostgreSQL and by the Stripe Sandbox E2E.
- **Approval before archive:** yes. The change touches how a paid plan starts, which is live.

## Risks / Trade-offs

- [A limit for the whole product can be used up by one caller, and then others wait] → It only delays: a search waits for a daily run, for up to 30 days, and a new artist for the next hour. The admin is told, and the edge limit per address stops a single source.
- [One account tries many stolen cards on one payment] → Left to Stripe's own protection (decision 5). Stripe's dashboard shows blocked payments.
- [Several people behind one address] → No new limit counts per client address.
- [The estimates are wrong] → Every number is configuration. The access log shows each refusal, and the first weeks after the launch are looked at (task 3.6).
- [A browser with another push service, such as a fork of Chrome] → It cannot get notifications. The first task lists the hosts in use.

## Migration Plan

1. Proto Release with the maximum lengths. Old clients keep working.
2. Backend migration: the new table. It applies on merge, before the release uses it.
3. Backend release. From then on no subscription with another host can be stored. Those stored before, if task 2.1 finds any, are deleted by a second migration, merged after the rollout (task 3.5).

Rollback: the previous backend version ignores the table. Workflows of the new names that are still running need the version that knows them, as in every release.
