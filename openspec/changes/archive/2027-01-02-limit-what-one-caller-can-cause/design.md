## Context

See proposal.md for the motivation. What exists today, read on 2027-01-01:

- The fan API limits requests per User and per client address, in the memory of each process.
- Three limits on effects exist, in memory (`slidingWindowLimiter`): verification codes per User, passkey recovery per address and client, sign-in links per Organizer. A deployment empties them, and each instance counts for itself.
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

**Goals:** nobody can use up, by calls the request limit allows, an email reputation, a monthly budget, a queue or the database connections that all fans share. Ordinary use never meets a limit.

**Non-Goals:**

- Protection of the sign-up against automated accounts. It is an open decision of the owner in `prepare-production-for-public-launch`. The limits on searches and new artists hold whatever the number of accounts; the limits per User do not.
- The limit per client address at the edge, the number of instances, and alerts on spending and emails: `prepare-production-for-public-launch`.
- Selling tickets and everything an Organizer does, including how long tickets are held and how many ticket sale searches a day makes: specification#1847. Ticket sale searches need no limit for the launch, because a series is searched once in 10 days: 205 series have upcoming concerts, so at most about 20 a day, and 15 were made in the last three weeks.
- Moving the registration of similar artists out of the call (liverty-music/backend#1214). This change bounds it.

## Decisions

### 1. No new mechanism for counting

Each limit uses what is there:

| Limit | How it counts |
|---|---|
| Verification emails per address and per User | two more `slidingWindowLimiter`, beside the one `EmailVerification.Create` has |
| Searches on a follow | the rows of `concert_searches` whose `search_time` is in the last 24 hours; each searched artist has one |
| New artists | the rows of `artists` whose `id`, a UUIDv7, was made in the last 60 minutes; the primary key serves the query |

- **Emails in memory**: with the 2 to 4 instances of the fan API an address can get up to 12 emails in 60 minutes instead of 3, and a deployment starts the count again. Both are still far from what makes an email service suspend an account.
- **Searches and artists without a lock**: the count is read before the search starts or the artist is stored, so a few calls at the same moment can all pass. The numbers leave room for that, so neither count takes a lock.

Alternative: an entity LimitedAction with a table, a lock per subject and a daily removal, which counts every effect exactly and across instances. It adds an entity, an operation and a maintenance step for an exactness that none of the limits needs.

### 2. Where the limits are checked

`EmailVerification.Create` asks the limits per User first and the limit per address last, so a User whose limit is used up cannot use up the limit of an address. `SearchNewConcertsOnFirstFollow` counts the searches of the last 24 hours before it calls `SearchNewConcerts`, so `SearchNewConcerts` need not know who called it, and the daily run never meets this limit.

### 3. The numbers

| What | Limit | Basis |
|---|---|---|
| Verification emails per address | 3 in 60 minutes | the same as passkey recovery has |
| Verification emails per User | 3 in 10 minutes, 10 in 24 hours | the first exists; the second is an estimate: three full tries of the first |
| Daily concert run | 40 artists | measured: decision 4 |
| Searches on a follow | none once 70 artists were searched in 24 hours | what the monthly budget allows a day: decision 4 |
| New artists, whole product | none once 1,500 were registered in 60 minutes | the look-ups start one per second and an artist needs two, so 1,800 artists an hour is the most they work off; six times the busiest hour |
| Requests per signed-in fan | 10 a second, burst 100 | measured: 7 times the busiest 10 seconds of a person; the merge at sign-up sends 60 calls at once |
| PushSubscription per User | 10 | measured: 3 times the most a User has |
| Request, notice from Stripe | 256 KiB, 1 MiB | far above the longest text of 8,192 characters; the largest notice of 30 days was 9,043 bytes |
| Name search | 100 characters | measured: twice the longest artist name |
| ID token | 8,192 characters | it repeats the email: about 1,500 characters for an email of 40, and about 2,300 for the longest one of 165 |

The estimates have no measurement, because the product has no ordinary users yet. Every number is configuration, and the first weeks after the launch are looked at (task 3.5).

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

**What starts a search.** A fan cannot ask for a search. Two things start one: the daily run over the followed artists, and the first follow of an artist nobody followed before, so that a new fan sees concerts at once instead of the next evening. The first follow happens once per artist, whoever follows it later.

**Why a follow needs a limit.** A fan can follow 50 new artists a day (an existing limit). Two accounts that follow 50 artists nobody followed before and drop them again, day after day, cost about ¥230 a day on top of the daily run and use up the monthly budget of ¥5,500 in about 20 days. Then every search stops until the next month, for every fan.

**The budget.** ¥5,500 a month at ¥2.3 a search are about 80 searches a day. 70 in 24 hours leave a margin: 2,100 in 30 days, about ¥4,800 and 4,200 of the 5,000 free queries ("5,000 free search queries per month ... then $14 per 1,000", ai.google.dev, Grounding with Google Search, Pricing). Of the 70, the daily run takes at most 40 (21 today), so at least 30 new artists a day are searched at once (49 today). The others wait for a daily run. The daily run itself ignores the 70, so follows can never stop it.

**The order.** The run sorts by the time since when an artist is due. Under load every artist then waits the same number of days longer, an active artist is still searched sooner than a quiet one, and nobody can push others back by following new artists. Taking never-searched artists first would let 40 new follows a day stop every other search. `FollowRepository.ListAll` also returns the time of the oldest present follow, and the new `ConcertSearchRepository.ListByArtists` reads the searches at once. The time since when a search is due is a pure function of ConcertSearch beside `IsFresh`, and `SearchNewConcerts` decides by it whether to skip, so the order and the skip cannot disagree. `SearchNewConcerts` tells its caller whether it started a search.

The log line of the daily run shows how many artists are left and how long the first has been due. When artists are left for a week, the owner decides between a higher budget and longer intervals. `measure-official-page-change-detection` examines how to search less often for the same result.

Retries of one search for a busy service are not counted: a refused call costs nothing. A call that times out may be billed; 769 calls failed in the measured period, and the ¥2.3 above already holds their cost.

**Verified on 2027-01-02** with the run's own code over 60 days and 500 followed artists in the measured mix: artists of one interval searched on the same day differed in how long they had waited by at most 31 hours (every 14 days), 24 hours (every 4 days) and 27 hours (quiet), and no artist left for later had been due longer than one searched that day.

### 5. No limit on starting payments

Many calls to Stripe cost nothing and harm no other fan. Stripe limits an account to 100 requests a second in live mode (docs.stripe.com/rate-limits), which the limit per signed-in fan keeps far away, and it protects against the trying of stolen cards itself: the Payment Element has "many automated and manual controls in place to mitigate card testing, including rate limiters, AI models, CAPTCHA triggers, ongoing reviews, and so on" (docs.stripe.com/disputes/prevention/card-testing). So this change counts neither payments nor declined cards.

What does harm others is a database connection that waits for Stripe: decision 6.

### 6. Subscribe without a lock during the call

`Subscribe` calls Stripe while it holds the lock on the fan's row, and each further call of the same fan waits for that lock. Every one of them holds one of the 10 database connections of the instance, so one fan who sends 10 calls at once takes all of them, and that instance answers nobody else until Stripe has answered or the waiting calls give up after 5 seconds (`lock_timeout`). The fan can repeat this.

Instead, `Subscribe` checks the fan and the plan, then starts the workflow `start-follow-plan`, ordered by User id (`InOrderOf`), and waits for it as `SetTier` does (`awaitForCaller`). The workflow creates or reuses the customer, stores its id, sets the email and starts the subscription. It returns the subscription's id, not the payment secret, because results of workflows are stored; `Subscribe` then reads the secret from Stripe with `FollowPlan.GetSubscription`, which therefore also returns the secret of a first payment that can still be made (`components/entity/follow-plan/get-subscription`).

The step of `ApplyEmailChange` that sets the customer's email goes into the same order of the same User, so the later email wins without a database lock. The implementation first lists every transaction in `internal/usecase` whose body calls an external port, and treats each the same way; reading the code found these two.

On 2027-01-02 every call in `internal/usecase` that runs a body in a transaction (`Transactor`, `Transaction`, and the `Prepare` of each email) was traced to the ports it reaches. Three calls reach an external port:

| Transaction | Call |
|---|---|
| `FollowPlanUseCase.Subscribe`, the first `LockUser` | `FollowPlan.StartSubscription` |
| `FollowPlanUseCase.Subscribe`, the second `LockUser` | `FollowPlan.SetCustomerEmail` |
| the step of `ApplyEmailChange` that sets the customer's email | `FollowPlan.SetCustomerEmail` |

The transaction of `create-from-discovered` reaches code that can ask the place catalog, but runs it with the places sealed, so it calls nothing outside the database.

The living spec `components/infrastructure/backend/process/database-decisions` allowed exactly these calls under a lock, so the change drops that exception from it.

How `start-follow-plan` runs:

- The call to Stripe, the store of the customer id and the email are steps of their own, each tried once because a caller waits, so a resumed run goes on with the customer it already has. An expected failure (Unavailable, DeadlineExceeded, FailedPrecondition, NotFound) is its result, so that the caller gets the code and no admin is paged; any other failure is an error of the workflow.
- A Subscribe whose workflow has not ended after 8 seconds fails with Unavailable; the workflow goes on, and a repeated Subscribe continues with its subscription.
- The runs of the order of a User wait for each other, so a Subscribe sent while `apply-email-change` of that fan is still retrying waits behind it.
- Subscribe in the fan API no longer stores the FollowPlan. The release still running does, so `fan_api` keeps INSERT and UPDATE on `app.follow_plans` (listed in `waiting` of the privilege test) until a migration after the release revokes them.

`Sync`, `SetTier` and `StopRenewal` stay in the order of their subscription and store under the User's lock, which no longer spans a call. A plan can become active in the moment between the second reading and the call to Stripe; the subscription started then waits for a payment nobody makes and lapses.

Alternative: put every change of a FollowPlan in the order of the User. A notice from Stripe names a subscription, and the order of the running workflows would change with the release. Alternative: idempotency keys at Stripe without an order. Two calls at once would still create two subscriptions to pay.

**An email written while the account is deleted.** The removal unsets the address on the Stripe Customer (`EndSubscriptions`) and then removes the User. A run that had read the User before (the email step of `apply-email-change` or of `start-follow-plan`) could write the address afterwards, and it stayed. The lock that both held before did not prevent it, because the removal unsets the address without that lock.

So `remove-user` reads the customer id under the User's lock, and `delete-user` then starts the workflow `forget-removed-customer` in the order of the User, which calls `EndSubscriptions` again. Every writer of the address is in that order: one that runs has ended before it, and a later one finds no User. The removal does not wait for it. A new run of `start-follow-plan` reads the User first, so one that waited behind the removal creates nothing at Stripe.

No other outside service has this problem: `delete-user` removes the identity, and a write to a removed identity fails; it clears nothing at Postmark or PostHog.

Alternative: run all of `delete-user` in the order of the User. An account would stay while a run before it keeps retrying, for up to 24 hours, although the fan was told it is deleted. Alternative: mark the User as being deleted and refuse the writes. A write already under way would still arrive, and the mark is a new state.

### 7. Requests

The limit per signed-in fan is 100 a second today, which lets one account keep the small production database busy. It becomes 10 a second with a burst of 100. Only the two defaults change. The limit for guests stays, because several guests share an address and the nightly load test sends its calls as guests.

A refused `Follow` shows the message of the daily limit of new follows, because both limits answer with ResourceExhausted and nothing else the browser reads. That is accepted: a burst of 100 is more than a fan reaches by tapping, and telling the two apart would need a new error detail for that one call.

Alternative: a second, lower limit for calls that change something. It would need a marker on every reading method of every service, and would not help against reading, which costs the database more than most changes.

### 8. What the protection is worth

| Protection | Without it | What it adds |
|---|---|---|
| Emails | the email service suspends the account, and nobody can verify an address | two more limits of an existing kind |
| Searches | the searches stop for a month for every fan | one sort and one count |
| New artists | the look-ups fall behind by hours | one count |
| Requests per fan | one account slows the database for all | two numbers |
| Push addresses | the backend sends requests to an address a caller chose | one function that exists in two places today |
| Sizes | a few large requests use up the memory | one setting per server and a length per field |
| No lock during a call | one fan, or a slow payment provider, blocks the fan API, whose pool has 10 connections | one workflow, built like the one of `SetTier`; an exception in the rules of the backend goes away |

Left out because they add more than they protect: an entity that counts effects, a limit on payments, counting declined cards, and a second limit for calls that change something.

### 9. Push addresses

The accepted hosts are `fcm.googleapis.com`, `*.push.apple.com`, `updates.push.services.mozilla.com` and `*.notify.windows.com`. One function of the entity package parses the address and gives the device family or refuses it; both the RPC and `DeviceFamily` use it. Apple documents `*.push.apple.com`, and Microsoft asks senders to check that the domain is `notify.windows.com`. The other two are the hosts the code recognises today. On 2027-01-02 all 5 stored subscriptions were on `fcm.googleapis.com`, so no stored row has to be deleted.

The eleventh subscription: `Create` locks the User's row, upserts, and deletes all but the newest 10 in the same transaction.

### 10. Sizes

`connecthttp.WithReadMaxBytes(256 KiB)` for the fan API, and one `http.MaxBytesReader` around every handler of the webhook server with 1 MiB. Both counts are far above what is sent: the longest field of a fan request, the ID token, has 8,192 characters. The largest of the 24 notices Stripe sent in the 30 days to 2027-01-02 was 9,043 bytes, headers included. The organizer API keeps its limit, because it takes other data.

### 11. Delivery

- **Preview:** no. On the screens only error messages change and the search field takes at most 100 characters, both checked by component tests; the limits are verified by tests against PostgreSQL and by the Stripe Sandbox E2E.
- **Approval before archive:** yes. The change touches how a paid plan starts, which is live.

## Risks / Trade-offs

- [A limit for the whole product can be used up by one caller, and then others wait] → It only delays: a search waits for a daily run, and a new artist for the next hour. The admin is told, and the edge limit per address stops a single source.
- [One account tries many stolen cards] → Left to Stripe's own protection (decision 5). Stripe's dashboard shows blocked payments.
- [Several people behind one address] → No new limit counts per client address.
- [The estimates are wrong] → Every number is configuration. The access log shows each refusal, and the first weeks after the launch are looked at (task 3.5).
- [A browser with another push service, such as a fork of Chrome] → It cannot get notifications. No stored subscription uses another host.

## Migration Plan

1. Proto Release with the maximum lengths. Old clients keep working.
2. Backend migration: the database function that starts the new workflow, and its grants. It applies on merge, before the release uses it.
3. Backend release. From then on no subscription with another host can be stored. Those stored before, if task 2.1 finds any, are deleted by a second migration, merged after the rollout (task 3.4).

Rollback: the previous backend version does not use the function. Since migration `20270101180056` (task 3.6), `fan_api` may no longer write FollowPlans, which a version before v1.215.0 does when a subscription starts: a rollback to one needs a migration that grants those writes again, first. Workflows of the new names that are still running need the version that knows them, as in every release.

## Production check

Backend v1.215.0, released 2027-01-02 at 03:47 JST after the Stripe Sandbox E2E run 53180992872.

| Check | Result |
|---|---|
| Rollout | every workload on v1.215.0 and ready |
| Migrations | up to `20270101180056`, applied |
| Nightly load test, 04:05 JST (run 53185098264) | failed on the files of the fan web app: 32% had no answer within 10 s. The calls to the fan API had no failure, p95 672 ms |
| The same load again, 04:26 JST (run 53187657674), same Pods | passed: no failure; p95 352 ms for the files, 287 ms for the calls |

The failure is not of this change. A fan-web Pod may use 0.1 CPU, and the load takes up to 97% of that, so a backlog at the start does not clear. `prepare-production-for-public-launch` task 3.1 raises it.

Fan web app v1.225.0, released 2027-01-02, checked at 05:18 JST with the E2E test fan in Chrome against production: the search field takes 100 characters, a search finds the artist, the follow is kept, and a hype change from Nearby to Away is still there after a reload. No call was refused, and the pages raised no error.

**First daily run with the limit**, 2027-01-02 at 18:00 JST: 173 followed artists, 2 searches started, 0 failures, 0 left for a later run. `first_left_due_days` is absent, as intended when none is left. Read-only in the database, the 2 were the only artists due at that moment: 18 others had passed their time, and all of them have ended their activity, so they are never searched. No error in the backend namespace. The limit itself was not reached, so only the tests show what a run does then.

**An interval is mostly one day longer than its window.** 10 more artists became due 0.4 to 2 seconds after the run had read the list, so they wait for the next run. A search takes place some seconds after its run began, and its window of 96 hours ends the same number of seconds after the beginning of a later run. In the 30 days before this release the searches of one artist were 5 days apart 51 times and 4 days 26 times, 8 days 197 times and 7 days 47 times. This is as the specs say (an artist is due once the whole window has passed), this change did not cause it, and it makes fewer searches than the 21 a day of decision 4, not more.

## Scenarios no automated test can verify

@spec-manual components/infrastructure/fan/web/global/hosted-login "Metrics asked for from outside" -- the sign-in service runs in production only. After the setting of cloud-provisioning#1044 is live, request the path from outside the cluster and expect 404. A test in cloud-provisioning fails when the setting is removed. Checked on 2027-01-01 at 16:05 UTC, after the rollout: 404.
