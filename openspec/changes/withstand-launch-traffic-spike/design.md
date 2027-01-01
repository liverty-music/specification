## Context

See proposal.md for the reason. This section holds what was checked or measured, because each decision below rests on one of these facts. Everything was read or measured on 2026-12-29.

**What the load balancer sends.** It appends `CLIENT_IP,LOAD_BALANCER_IP` to `X-Forwarded-For` and "does not verify any IP addresses that precede" the two ([Google's documentation](https://docs.cloud.google.com/load-balancing/docs/https#x-forwarded-for_header)). `ClientIP` in backend `internal/infrastructure/server/ratelimit/ratelimit.go` takes the last entry, which is the load balancer's address. These limits use it:

| limit | value per client |
|---|---|
| calls without a sign-in to the fan API | 30 a second, burst 60 |
| `UserService.RequestPasskeyRecovery` | 10 in 60 minutes |
| `OrganizerService.SendSignInLinks` | 10 in 60 minutes |
| scanner calls with an unknown link token | 10 in 10 minutes |

All callers therefore share these limits. Task 1.1 reproduced it in production on 2026-12-29, before anything changed. For 10 seconds one address sent 40 `ArtistService.ListTop` calls a second, while the release probe (`k8s/tools/release-probe/pod.yaml`, `MODE=api`) called from a second address about 3 times a second; it waits 0.1 s after each answer, so it stays below the 10 a second the task named. The first address had 61 of its 400 calls refused with ResourceExhausted. The second address had 10 calls refused, all within those 10 seconds, although it stayed far below the limit. The load balancer's log shows the two as different addresses.

**What a full connection pool does.** The fan API has 2 database connections in production (`DATABASE_MAX_OPEN_CONNS`), and the readiness check pings the database through the same pool, with a limit of 10 seconds. The pool serves waiting callers in order. A test with pgx, 2 connections, queries of 0.2 seconds (10 a second fit) and 30 calls a second for 40 seconds showed:

| | no limit on the wait (today) | wait of at most 3 seconds |
|---|---|---|
| calls answered | 434 | 422 |
| calls failed | 766, after 30 seconds each | 778, after 3 seconds each |
| slowest answered call | 29.9 s | 3.2 s |
| readiness checks under load | all failed, after 10 s | all passed, after 3.0 to 3.1 s |

**What a first visit costs the fan web server.** It asks for 9 requests that the edge cache does not answer. k6 sent them to the production Caddyfile in a container with 0.1 CPU and 128 MB, for 14 seconds each:

| first visits a second | today, p95 | `sw.js`, `start-guard.js`, `config-prefetch.js` compressed in advance, p95 |
|---|---|---|
| 17 | 2.86 s | 3.72 ms |
| 34 | 48.95% failed | 1.79 s |

**What the spike is assumed to be.** 10,000 guests in 10 minutes are 17 first visits a second. A guest who follows 5 artists causes about 12 calls, so 200 calls a second in all. The fan API may grow to 4 instances (change `prepare-production-for-public-launch`), so one instance carries 50.

## Goals / Non-Goals

**Goals:** a spike is limited per caller, refused early instead of queued, and not multiplied by the app; a regression in capacity shows the next morning.

**Non-Goals:**

- Database tier, instance counts, autoscaling and Cloud Armor. [cloud-provisioning#991](https://github.com/liverty-music/cloud-provisioning/issues/991) lists them for the days before the launch; "the launch issue" below means it.
- Caching pages in the edge cache. The owner decided on 2026-12-10 that a release must show on the next load.

## Decisions

### 1. The load balancer writes the client address into a header of its own

Every rule of every HTTPRoute in front of an API gets a `RequestHeaderModifier` filter that sets `X-Client-Address: {client_ip_address}`. The load balancer replaces the variable with "the client's IP address", and "headers added by the load balancer overwrite any existing headers that have the same name" ([custom headers](https://docs.cloud.google.com/load-balancing/docs/https/custom-headers)), so a caller cannot forge it. GKE Gateway accepts these variables in an HTTPRoute ([deploying gateways](https://docs.cloud.google.com/kubernetes-engine/docs/how-to/deploying-gateways)).

In the backend, one function returns the client address: the header's value when it is an IP address, otherwise the address of the connection. All limits use it, and `X-Forwarded-For` and `X-Real-Ip` are no longer read. When a request through the load balancer brings no valid value, callers share a limit as they do today; the function logs this as an error. It recognizes such a request by the `Via: 1.1 google` that a global external Application Load Balancer adds to every request ([header support by mode](https://docs.cloud.google.com/load-balancing/docs/https), read on 2026-12-29), so that a request that did not pass the load balancer logs nothing and `X-Forwarded-For` stays unread.

The access log gets the header through `WithHTTPHeaders`, an option `pannpers/go-logging` already has, as `x_client_address`. The library's own `remote_addr` stays the first entry of `X-Forwarded-For`, which a caller can write; nothing in cloud-provisioning or backend reads it (searched on 2026-12-29).

- **A route without the filter** would pass on what the caller wrote. A test in cloud-provisioning reads every HTTPRoute of the namespace `backend` and fails when a rule lacks the filter, uses `add` instead of `set`, or holds another value. The webhook rule has it too, so the check has no exception.
- **Order.** The filter goes live first; a backend that does not read the header ignores it.
- *Alternative: read the second entry of `X-Forwarded-For` from the right.* It needs no filter, but the backend then has to know how many proxies stand in front of it, and `go-logging` needs a new option.
- **Live since 2026-12-29** (task 1.2, [cloud-provisioning#993](https://github.com/liverty-music/cloud-provisioning/pull/993)). The load balancer's URL map sets `X-Client-Address: {client_ip_address}` with `replace: true` for all 6 rules, every route is `Accepted`, and 10 minutes later no uptime check of the fan API had failed.
- **The backend reads it since 2026-12-29** (task 2.3, backend `v1.206.3`, [backend#1191](https://github.com/liverty-music/backend/pull/1191)). Task 1.1 repeated: the first address had 44 of its 400 calls refused with ResourceExhausted, the release probe at the second address none of 155. One call to each API with a forged `X-Client-Address` (`192.0.2.77`): the access logs of the fan, organizer and reception APIs show the sender's own address in `x_client_address`, the same as `remoteIp` in the load balancer's log. The admin API answered 401: it has no procedure without a sign-in, and such a call is refused before the access log. Its access log was checked with the calls of a signed-in admin instead: all 10 carry the address that the load balancer's log shows (a browser cannot send the forged header, and the filter on the admin route replaces one, task 1.2).

### 2. A bounded wait, and a readiness check that judges only the database

The readiness check fails because it stands in a queue that has no end. So the queue gets an end. `TracedPool` gets one way to acquire a connection, which waits at most 3 seconds; `Query`, `QueryRow`, `Exec`, `Begin` and the two repositories that need a connection of their own (`catalog_artist_read.go`, `catalog_artist_repo.go`) use it. `Ping` waits without this limit: callers ahead of it leave after at most 3 seconds, so it gets the next connection that is given back. `Raw()` stays for the workflow engine.

The paths left without the limit, because nobody waits for their answer or the check is bounded otherwise: DBOS over `Raw()` (the workflow worker and the `workflow` admin commands), every query of the worker and the scheduled jobs (the catalog Sync of `catalog_artist_repo.go` is one), `Ping`, and the wait for the database at startup, which has its own budget.

When no connection is given back within the check's 10 seconds, because long queries or lock waits hold them all, the check has learned nothing about the database: the previous result stays. `Ping` reports this case with an error of its own, which it returns only when its wait ended while all connections were in use; a failed or hanging connection attempt still counts as an unreachable database. Without this rule two queries of 10 seconds would take the only instance out of service.

"In use" means that a caller holds the connection, and `TracedPool` counts those itself. The pool's own count also keeps a connection it is still closing, which for a database that no longer answers takes 15 seconds (pgx waits that long for the server to confirm a cancelled query). Measured with production's times and a database that falls silent: with the pool's count the check still reported ready after 48 seconds, past the 45 the requirement allows.

`ProcessClient.Await`, which reads a workflow's result again and again until its own time is over (5 seconds for an account deletion), treats a refused wait as a result that is not there yet and reads again at its next poll. Otherwise a deletion that is under way would be reported as failed.

- **3 seconds:** longer than a passing burst, shorter than the 10 seconds of the readiness check by a wide margin. The API wiring sets it; the workflow worker and jobs set none.
- **Work that has to finish waits without the limit**, marked with `usecase.MustFinish`: the passkey recovery link, sent after its call was answered, and `turnOffIfDeactivated` of an Organizer deactivated while it was provisioned, which no later sweep revisits. Each has a 30-second limit of its own, which `usecase.MustFinish` takes as an argument. The CI review of backend#1192 found the second, and that it had no limit. The other detached work of the API servers keeps the limit, because something else makes up for its failure: the official site lookup of a first follow (a refresh job picks up misses; it now ends after 5 minutes) and the sitemap's read (the last one is served).
- **A wait that ends while other calls hold connections is `ErrNoFreeConnection`** ("the server is busy"), which `ProcessClient.Await` and the readiness check treat as no news. A wait that ends while no call holds one is Unavailable because no connection could be made.
- **Unavailable, not ResourceExhausted:** screens show ResourceExhausted as a limit the fan reached ("too many attempts"). Unavailable is also what the 5xx alert at the load balancer counts, so an admin learns of the overload.
- *Alternative: a connection of its own for the readiness check.* It answers the readiness check but leaves fans waiting 30 seconds for a failure. It also takes one more connection for each of 5 API Pods, twice that during a release, when the budget in `postgres.ts` already reaches 30 of 37.
- *Alternative: limit the calls in progress per server.* The right number depends on how much of each call is database work, so it would need tuning per API; the wait for a connection measures the shortage itself.

**A call whose caller's time ends during a query answers DeadlineExceeded** (task 3.4). `toAppErr` returned the context error without an apperr code, which the RPC interceptor answers as Unknown; three such calls were seen on 2026-12-29 (see Production results).

- It is still a 5xx at the load balancer, so it does not quiet the alert.
- Every exported repository method returns database errors through `toAppErr` (checked with a data-flow analysis of `rdb`), and the other adapters a call passes through already give a context error a code.
- A workflow step tries DeadlineExceeded again. No step runs a second time because of this: a step's context ends by the workflow's deadline, where DBOS ends the wait for the next try at once, or by `variantTimeout`, which covers no database call.
- context.Canceled keeps no code: the interceptor already answers Canceled when the caller left, and logs the error when the server cancelled a context of its own.
- The API's own 30 seconds still answer Unavailable.

Google's SRE book gives the same advice: keep queues short "which results in the server rejecting requests early" ([Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/)).

**A query a person runs by hand ends after 30 seconds** (task 3.5). On 2026-12-29 one analysis query by hand ran 4 minutes on the `db-f1-micro` instance and slowed sign-in and the fan API (see Production results).

- Each developer sets the default on their own login, `ALTER ROLE CURRENT_USER SET statement_timeout = '30s'`, when they are added. It holds however they connect. The `psql` line of the runbook also passes the option, which covers a login whose default is not set yet.
- **Why not a migration:** `postgres` has CREATEROLE but no ADMIN OPTION on the IAM users, which Cloud SQL creates, so PostgreSQL 16 and later refuses `ALTER ROLE ... SET` on them (read in production, PostgreSQL 18.7; reproduced on a PostgreSQL 18 container). A role may set its own default.
- **Why 30 seconds:** of 54 queries by hand that took over 1 second in the 30 days before, 5 took over 30 seconds (the longest 54 seconds).
- No backend test can show this; a read-only check in production does.
- *Alternative: a database flag or a database-wide setting.* It would also end the queries of the backend processes, among them the catalog Sync.

### 3. One second attempt for reads, none for writes

`createRetryInterceptor` sends a call again once after a random wait of 0.5 to 2 seconds, still only for Unavailable, and from now on only when the method is a read: its name starts with `Get`, `List` or `Search`. An overloaded API then receives at most 2 times its calls, not 4. A connection reset or a single 502 is over within that wait; an outage of minutes is not helped by 3 attempts within 1.4 seconds either. The SRE book asks for randomized backoff and a limit per request; both hold.

**Writes.** Today the app also resends writes such as `CheckoutService.Confirm`. With the bounded wait, a call can fail with Unavailable after it has already written something, so an unasked second attempt would run into its own first one. The fan sees the error instead, and repeats the action if it is still needed.

- *Alternative: mark the reads in the proto with `idempotency_level = NO_SIDE_EFFECTS`.* The option also makes the servers accept these calls over HTTP GET, which nobody asked for. The names follow the `rpc-design` rule, and a method with any other name is not resent, so a mistake is on the safe side.

**My Artists.** `my-artists-route.ts` sends a failed `Unfollow` and `SetHype` again at once, on top of the interceptor: up to 8 calls before this change. The screen keeps that one retry and the interceptor no longer adds to it, so these two writes are sent at most twice. Both set a state, so they are safe to repeat. The route's code does not change. A search of the app on 2026-12-29 found no other retry of a call; the verification of 2027-01-01 found two. The service worker queued a follow, unfollow or hype change that got no answer (and `ArtistService.Create`, which no screen calls) and sent it again later, although the screen had already shown the failure and gone back: task 8.1 removes this. The merge of a guest's data keeps a follow it could not save for a later start, which its story asks for, so the rule names it.

- *Alternative: wait 0.5 to 2 seconds before this retry too.* Built first in frontend#1439 and taken out; the owner decided on 2026-12-30. During a wait the fan can choose again for the same artist, so `FollowStore` has to hold the retry, send one artist's calls one at a time, remember what the server holds and roll back to it. That is some 300 more lines of ordering rules, and the CI review found a path outside them four times. A second write sent at once costs little: the writes of one screen are a small part of the calls, and they reach an overloaded server at most twice.

A 429 without a Connect body, which Cloud Armor will send once it enforces its limit, also reads as Unavailable in Connect-ES. One attempt more is acceptable there.

### 4. The build compresses everything that is served unchanged

`scripts/precompress.ts` walks the whole build instead of `assets/`, and leaves out two kinds of files:

- **Pages (`*.html`)**, because Caddy writes them per request (`templates`).
- **`config.json`**, because each environment mounts its own file over it. Caddy would prefer the build's `config.json.br` and serve the build's configuration in production.

The Caddyfiles already have `precompressed br` on the file server, so only their comments change. Images, fonts and brotli copies are left out as well, because they are compressed or binary already; any other file counts as text, so that a new kind of text file is not missed. Since change `keep-every-release-loadable` moved `start-guard.js` and `config-prefetch.js` under `/assets/`, only the fan app holds text files outside `/assets/` other than pages and `config.json` (`sw.js`, `manifest.webmanifest`, `robots.txt`), so the test of "The service worker is requested" covers the fan app.

### 5. One load test, against production

A capacity test answers whether production carries the launch, and only production has the Cloud SQL tier, the load balancer and the number of instances that decide it. There are no fans yet, so a slow minute at night harms nobody. The test lives in cloud-provisioning, which also holds the sizes it checks: k6 scripts and one workflow, `load-test.yml`.

| | once before the launch | nightly until the launch | after production is resized | nightly after the launch |
|---|---|---|---|---|
| purpose | what gives way first | a release that made it slower | go or no-go for the launch | a release that made it slower |
| guest calls a second | 50, 100, 200 | 3, what today's 1 instance holds | 200, for 4 instances | less, set in the launch issue |
| first visits a second | 17 | 17 | 17 | less, set in the launch issue |
| duration | 2 minutes each | 10 minutes | 10 minutes | 10 minutes |
| start | by hand | cluster, 04:05 | by hand | cluster, 04:05 |

- **Finding the limit.** The run stops at the first amount that fails. Today's production has 1 fan API instance and the smallest database tier, so it is expected to fail below 200. The people using it then get slow answers or errors for up to 2 minutes, sign-in included, because Zitadel shares the database. The result says which size in the launch issue matters most, while there is still time to act on it.
- **Schedule:** 04:05 in Japan, 19:05 UTC, an hour the owner chose. The run by hand that looks for the limit starts at the same time of day. Two daily jobs of the backend start at 04:00 (`official-site-refresh`, `venue-coordinates-refresh`) and took 15 and 14 seconds on 2026-12-29, so they are over by then; the next daily job starts at 05:00.
- **The cluster starts the night's run** (changed 2026-12-31). The CronJob `load-test-nightly` in the prod `argocd` namespace dispatches the workflow as `liverty-music-cluster-bot`, with the installation token ArgoCD Notifications already uses; that namespace alone can read the App's key. GitHub's `schedule` trigger cannot hold an hour: the first scheduled run, set to 19:05 UTC, started at 00:25 UTC, and the nightly CI run of frontend, set to 19:17 UTC, started between 22:13 and 14:42 UTC in its last 20 runs. GitHub says such a run "can be delayed during periods of high loads" and that some "may be dropped" ([schedule event](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)).
- **A night that does not pass is reported** (added 2026-12-31) as the Issue "Nightly load test failing", written by the reusable workflow that reports the nightly CI of backend and frontend. The run reports its own result, and a passing night closes the Issue. A run that never starts cannot report itself, so `load-test-watch.yml` opens the same Issue when no run of the App from the last 24 hours ended in success or failure or is still going, which also covers a run cancelled while it waited and so started no job; GitHub's delay does not matter to this check.
  - *Alternative: a Cloud Monitoring alert on a failed Job.* It needs kube-state-metrics to watch the `argocd` namespace and another alert policy, and it sees neither a dispatch that GitHub accepted and did not run, nor a disabled workflow.
- **Several senders.** One client address may send 30 calls a second without a sign-in, and the load balancer now writes that address, so a script cannot pretend to be many guests. The workflow splits the calls over parallel jobs of at most 25 a second: 1 job at night, 8 for the full load. GitHub does not promise that two jobs have different addresses; task 5.2 checks it in the load balancer's log. A call refused with ResourceExhausted is reported apart from other failures, because it means that the senders shared an address.
- **k6**, with the `constant-arrival-rate` executor: its iterations "start independently of system response" ([k6 documentation](https://grafana.com/docs/k6/latest/using-k6/scenarios/executors/constant-arrival-rate/)), so a slow server does not lower the load it is tested with. Thresholds in the script decide pass or fail.
- **A run stops while production is failing** (added 2026-12-30). A job stops its load when more than 10% of its guest calls or of its first visit requests have failed since the load started, checked from 30 seconds in. Without this, the run of 2026-12-29 kept production down for its whole 10 minutes. The rate covers all requests since the load started, so an outage late in a run takes longer to stop it: after 8 good minutes, about 1 minute. `scripts/__tests__/load-test.test.ts` runs the k6 script against a stub server in place of production, so CI installs k6 too.
- **What it calls.** The artists that `ArtistService.ListTop` returns, as a guest would, and the page and files the live page asks for. `ArtistService.Search` is left out, because it calls another company's API.
- **The files of a first visit** are the page, what its markup names (two favicons, the touch icon, the manifest), `/config.json` and `/sw.js`, less what the edge cache holds (`Cache-Control: immutable`): 7 requests on 2026-12-30. The 9 of the measurement in Context included `start-guard.js` and `config-prefetch.js`, which now have hashed names under `/assets/`. The app's code asks for `/config.json` and `/sw.js`, so the script names these two.
- **What the times include.** k6 measures on a GitHub runner, so a p95 includes the network to the load balancer. Each job has to pass the thresholds by itself, which also holds them for all calls together.
- **What it leaves behind.** `ArtistService.ListSimilar` registers a similar artist that production does not know yet, as for any guest. The top artists change little from night to night, so this happens mostly in the first run. k6 runs no app code, so product analytics does not count it. The logs grow by about 2 GB a month (2.5 KB for each of 30,000 calls a night).
- **Alerts stay on.** The alerts for 5xx responses and slow answers can fire during a run. Until the launch that is the news the test exists for.
- **After the launch** the test compares nights and does not look for the limit. k6 recommends for production tests "when the system handles less traffic" and gives "half of the average traffic level on a weekly basis" as an example ([automated performance testing](https://grafana.com/docs/k6/latest/testing-guides/automated-performance-testing/)). The full load is sent before a large sale only.
- *Alternative: a nightly test of the images in containers with production's limits.* It finds a slower release no earlier, since both run once a day, and says nothing about the database tier or the load balancer. It needs a second environment with made-up data. Its one advantage, overload without harm, is covered in CI: task 3.2 loads a real connection pool with 3 times what it can answer, and checks that the server recovers when the load falls (requirement "An overloaded API server recovers by itself" of `backend/process/health-probes`).

When production does not reach 50 calls a second, look at the cause in this order: the query (`ArtistService.ListTop` is the same for all guests and can be kept in memory), then the size (CPU of the instance, database tier). A size that has to rise goes into the launch issue with the measured value, and the nightly amount is lowered to the highest one that passes until then. Today that is 3 guest calls a second (see "Production results").

**The requirement of 50 calls a second moved (owner, 2026-12-30).** Production does not answer 50 guest calls a second per instance until its database is bigger, which is step 2 of the launch issue, a few days before the launch. So the requirement "Production answers 50 guest calls a second per instance" with its scenario "Share of the launch traffic" leaves this change and goes to `prepare-production-for-public-launch`, which makes it true and verifies it with the full load test. This change does not claim what production does not do. The first visits requirement stays, since production meets it.

**The top list is kept 30 seconds (task 3.6).** `ArtistUseCase.ListTop` answers from a read sent less than 30 seconds before, one for each country name `Artist.ListTop` recognizes and one for no country, each of the 100 artists a caller may ask for. Calls made while a read is under way share it. So an instance runs the query at most once in 30 seconds for each of 51 keys, whatever countries and limits callers send. `restore-discovery-without-lastfm` removed an earlier 6-hour reuse because "the query is cheap and a newly found concert should show at once"; the load test showed that the query is not cheap under load, and 30 seconds keeps its scenario that a new concert shows a minute later. A failed read is not kept, and each instance keeps its own reads, so two instances can differ for up to 30 seconds. *Alternative: keep each (country, limit) a caller sends.* A caller could then force the query by changing either.

**The guest reads made cheaper before the database tier is decided (tasks 3.7 to 3.9, agreed with the owner 2026-12-31).** Measured read-only in production that day: in a run of 3 calls a second, about 78% of the query time the load adds comes from `ArtistService.ListSimilar`, the catalog lookup of the listed artists (6.8 s of 14 s) and the read of the registered ones by MBID (1.8 s). The lookup reads about 100 artists in `musicbrainz.artists` (3 million rows), which does not fit the memory of the `db-f1-micro`: 2.6 ms when cached, 356 and 621 ms on the first run. A trial query that read the registered ones from `app.artists` without the catalog took 1.9 ms when cached. The query time explains only about a third of the CPU the load adds, so no CPU figure is promised.

- **The similar list reads the registered artists from `app.artists`** and the catalog only for the listed artists that are not registered. In the stored lists of the 12 artists with the most upcoming concerts, 78 to 100 of the first 100 entries are registered; of the rest, none is unknown to the catalog, 0 to 2 have ended and 0 to 20 are active. An active one is registered by the first call that reads it among its 50. An unregistered artist that has ended is looked up on every call, and that is accepted: it is a primary-key lookup of at most 2 artists in those lists, on pages every call of the same artist reads. Registering it would add an artist nobody is offered, with its verification and image sync.
- **A registered artist is judged by its own record**, as `ArtistService.ListTop` and Search already do. Its end of activity is what `Artist.UpdateActivityEnded` recorded at the last refresh, at most 30 days before (`entity.ArtistRefreshSlots`). In those lists 3 of 557 registered artists have ended in the catalog and not yet in their record, so they can be listed until the refresh records it. A registered artist the catalog does not know is listed.
- **The similar list gets no cache.** Whether it needs one is decided after the load test. The registration stays in the call ([backend#1214](https://github.com/liverty-music/backend/issues/1214)).
- **The top artists query drops the copy of the rule and its `LIMIT`.** 106 artists had an upcoming concert in production (104 offered), so the repository returns them all and the use case filters with `Artist.IsOffered` and cuts.
- **Concerts by artist are read once in 60 seconds** by the fan API for `ConcertService.ListByArtist` and `ListByArtists`, one entry for each artist, read and kept by the same mechanism as the top artists. It keeps at most 10,000 artists and concerts together and drops the oldest first; production has 2,495 events and at most 78 of one artist. An id nobody has is kept too, so a caller that sends random ids can push reads out, which costs no more than the reads of today. Each instance keeps its own reads. The other readers of concerts (`ListFollowed`, the admin and organizer APIs, notifications and the workflow worker) keep reading the database. A guest sees a published, changed or cancelled concert within 60 seconds.

### 6. Preview: no

No screen looks different; a failed write shows its error sooner. Tests in CI cover each change, and the preview receives too little traffic to show any of them.

### 7. Approval before archive: no

The change alters no screen, no stored data and no sign-in rule, and going back is a pin to the previous release.

## Risks / Trade-offs

- **Many fans of one mobile carrier can share an address.** The limits then count them together, and production is reachable over IPv4 only. → Better than today, when all fans share one. The launch issue has a step to read the number of refused calls per limit before and after the launch, and to raise a limit that refuses fans.
- **Calls fail after 3 seconds that would have succeeded after 10.** → Under a lasting overload the number of answered calls is the same (422 against 434 in the test), and the app tries once more.
- **An unreachable database is noticed later while every connection is in use.** → The calls that hold the connections end after at most 30 seconds, and the next check then has to connect and fails within its 10 seconds, so 45 seconds at most. An idle server notices as fast as today.
- **A write that meets a glitch now shows an error where the app used to resend it.** → The fan can repeat it. The change may already have been made, which only the fan's next look at the screen shows; that was so before, too, when the last attempt failed.
- **A glitch longer than 2 seconds now shows an error where a third or fourth attempt might have helped.** → Today's attempts end after 1.4 seconds, so this case does not get worse.
- **The load test makes production slow or unavailable for the few people who use it.** → Until the launch these are the owner and one tester. The run that looks for the limit happens once, stops at the first failure and is followed by a check of every Pod. After the launch the nightly amount is lower and the hour is quiet.
- **The load test fails for reasons of the senders or the network.** → Run it 5 times before turning on the schedule and record the spread here. A failed run is repeated by hand before anyone looks for a cause.
- **Cloud Armor would refuse the load test.** Its provisional limit is 600 requests a minute per address, and one job sends up to 1,500. → The launch issue names this in the step that enforces the limit.

## Migration Plan

1. cloud-provisioning: the filter, live on merge.
2. backend: the client address goes out in a release of its own, because its limits affect sign-ups today. Then the bounded wait.
3. frontend: independent of the backend, one release.
4. cloud-provisioning: the load test, after the three releases.
5. Rollback: pin the previous release (cloud-provisioning `docs/runbooks/prod-image-tag-pinning.md`). No data or schema changes.

Change `prepare-production-for-public-launch` holds a delta of the same per-IP requirement with the wrong rule. Task 6.1 corrects it, so that its later archive does not bring the rule back.

## Production results

### The bounded wait, v1.206.4 (rolled out 2026-12-29 08:30 UTC)

The "Fan API Server Errors" alert was open from 09:12:12 to 09:21:36 UTC, so task 3.3 starts its hour again when the alert closed. The release did not cause it:

- An ad-hoc `SELECT` over `artist_similar_mbids`, run with `psql` on the production database from 09:03:00 to 09:06:57, read the disk at up to 1,249 operations a second. The instance is a `db-f1-micro` and swapped, so Zitadel's queries took up to 36 seconds and the fan API's up to 3.
- The 503s are Unavailable as specified: one call found no database connection within 3 seconds, and the others could not have their token introspected within 5 seconds.
- The three 500s are calls whose own 10 seconds ended during a query. Such an error carries no apperr code and is answered as Unknown. `toAppErr` has done that since before this change.
- All API Pods stayed ready and restarted 0 times.

The quiet hour passed: from 09:21:36 to 10:23 UTC no `Fan API Server Errors` alert opened, and the load balancer answered 380 requests with 200, one with 204 and one with 401 (two more were closed by the client before an answer). Both fan API pods (v1.206.4) were ready with 0 restarts.

### The limit on queries by hand (checked in production 2026-12-29, cloud-provisioning#1001)

The default was set on the one human login after the owner's OK. A new session of that login, without `statement_timeout` in its options, showed `30s`; a 40-second query was cancelled after 30.0 seconds; after `SET statement_timeout = '1min'` a 35-second query ran to its end. None of the 16 logins of processes has a setting of its own.

The three scenarios concern the settings of the logins on the production database, which `postgres` and so no migration or test can set (task 3.5), so the check above is their evidence:

@spec-manual components/infrastructure/backend/process/database-manual-queries "Heavy query by hand" -- in production on 2026-12-29, a new session of the one human login showed `statement_timeout` 30s and a 40-second query was cancelled after 30.0 seconds.
@spec-manual components/infrastructure/backend/process/database-manual-queries "A person needs longer" -- in the same session, after `SET statement_timeout = '1min'` a 35-second query ran to its end.
@spec-manual components/infrastructure/backend/process/database-manual-queries "Backend process" -- read from the production database on 2026-12-29: none of the 16 logins of processes has a setting of its own.

### DeadlineExceeded when the caller's time ends, v1.206.5 (rolled out 2026-12-29 10:51 UTC, backend#1195)

Both fan API pods ran v1.206.5, ready with 0 restarts, at 11:06 UTC, and no alert had opened. The commit review found that the first version gave the code to any error that wraps a deadline, which also turned the pool's Unavailable for a connection that could not be made into DeadlineExceeded; `toAppErr` now leaves an error that already has a code alone. The same pull request takes the connections that tests set up with outside the wait limit: on a slow CI runner the limit was reached before the test began (backend#1194, CI run 52495283017).

### The frontend, v1.217.2 (released 2026-12-29, frontend#1439)

The four web apps ran v1.217.2, ready with 0 restarts. On `https://liverty-music.app`, asked with `accept-encoding: br`:

- `sw.js` answered with `content-encoding: br` in 14,203 bytes instead of the 46,240 it was served in before the release. `manifest.webmanifest` and `robots.txt` answered with brotli too. All three decompress to the files of the released image.
- `config.json` answered uncompressed with `apiBaseUrl` `https://api.liverty-music.app`.

Without the change, the test of "The service worker is requested" failed with `Error: sw.js / Expected: "br" / Received: null`.

### The load test (2026-12-29 UTC, cloud-provisioning#1011)

**The senders.** Two jobs had different client addresses in the load balancer's log, and no call was refused with ResourceExhausted (task 5.2; all 3,003 calls answered 200).

**50 guest calls a second do not hold at today's size.** The run of 10 minutes with the nightly amounts started at 21:57:00 UTC (run 52622134824; 2 senders of 25 calls and 8.5 first visits a second each):

- Every call succeeded for the first 50 seconds. From 21:57:50 most failed: 24,607 of 30,004 calls answered 503 and 175 got no answer within 10 seconds. The fan API logged 19,961 times `no database connection became free`. Successful calls then took about 6 seconds.
- The CPU of Cloud SQL (`db-f1-micro`) rose to 39% and then stayed at about 23%. (`database/memory/utilization` read 100%, as it did in every hour from 2026-12-29 to 2026-12-31, so it says nothing; `database/memory/components` showed 26% to 43% used and 49% to 68% free during the run, and the swap between 204 and 294 MB.) The CPU looks like a shared core that has used up its burst, which is an inference. It served 80 to 100 calls every 10 seconds from then on.
- CPU of fan-api: 30% to 54% of its 200m. CPU of the 2 fan-web Pods: 65% to 82% of their 100m. Database connections of `liverty-music`: 9 to 11, of which the fan API's pool has 2.
- Sign-in was affected, because Zitadel shares the database: the sign-in token probe failed 30 times between 22:02:40 and 22:09:10 UTC. The alerts "Fan API Server Errors", "Fan API Slow Responses" and "Fan API ERROR Log" opened. No Pod restarted. At 22:09:55 the fan API and `auth.liverty-music.app` answered in under 0.2 seconds again.
- First visits passed: p95 256 ms and 184 ms in the two jobs, no failures.
- Database time during the run (Query Insights): the query of `ArtistService.ListTop` 30%, the stored similar list of `ArtistService.ListSimilar` 21%, the concerts 12%, and the queries of Zitadel about 25%.

This run stands for task 5.3: 50 calls a second is the first amount that fails, and the database is what gives way first. It ran at 06:57 in Japan and for 10 minutes, not at 04:05 for 2. It was not repeated at 04:05, which would have taken sign-in down again without telling anything new.

**What the times from a GitHub runner include.** The runners are in the United States, so a request takes about 180 ms at the median. The first requests of a new connection took about 640 ms, whatever the file. In a run of 1 minute they are more than 5% of the requests and decide the p95 (first visits 600 to 790 ms at 1 and at 17 visits a second); in a run of 10 minutes they are not (184 and 256 ms). So a run shorter than 10 minutes overstates the p95.

**What follows** (the order of decision 5): the query first, which is task 3.6, then the size. A shared core cannot carry 50 calls a second for long, so the database tier goes into [cloud-provisioning#991](https://github.com/liverty-music/cloud-provisioning/issues/991), and the nightly amount of calls is the highest one that passes until then.

### The top artists read once for many callers, v1.208.0 (released 2026-12-30, backend#1206)

Both fan API pods ran v1.208.0, ready with 0 restarts, at 01:29 UTC; `ArtistService.ListTop` for Japan answered 200, and no alert had opened since the release. What the load test gains from it is measured by the next run (task 5.4).

### The nightly amounts with the top list kept 30 seconds (2026-12-30 UTC, backend v1.208.0 and v1.209.0)

**10 guest calls a second do not hold.** The run of 10 minutes from 01:32 UTC (run 52655091590) had no failure and a p95 of 0.2 s for the first 4.5 minutes. From 01:37 calls failed or took 6 s: 399 of 6,002 calls (6.6%) were answered 503 or 504 or not in time, and the p95 was 6.3 s. The CPU of Cloud SQL was 27% until then and 21% afterwards, against about 16% with no load. First visits passed (p95 255 ms), the sign-in token probe did not fail, the three fan API alerts opened and no Pod restarted. The top artists query is no longer among the six costliest; the stored similar list of `ArtistService.ListSimilar` takes 36% of the query time and the concerts 20%.

**5 guest calls a second are too many for 10 minutes.** Runs of 10 minutes with 17 first visits a second:

| Run | Load from (UTC) | p95 of guest calls | p95 of first visits | Result | Since the run before |
|---|---|---|---|---|---|
| 1 | 02:02 | 193 ms | 181 ms | passed | 19 minutes |
| 2 | 02:19 | 250 ms | 258 ms | passed (v1.209.0 rolled out at 02:24) | 7 minutes |
| 3 | 02:37 | 1.9 s | 190 ms | failed | 7 minutes |
| 4 | 04:08 | 332 ms | 253 ms | passed | 81 minutes |
| 5 | 04:58 | 252 ms | 374 ms | failed (one first visit not started) | 39 minutes |
| 6 | 05:52 | 1.8 s | 249 ms | failed | 43 minutes |

Run 3 was fast until 02:42; from 02:43 the p95 was 1.7 to 3.6 s. The same queries ran as often as before, each 8 to 10 times slower, while the CPU of Cloud SQL fell from 25% to 19%. `sales-reminders` needed a second attempt to reach the database at 02:45. No alert opened and the sign-in token probe did not fail. Run 6 went the same way 43 minutes after the run before it: a p95 of 0.2 s until 06:01, then 3 to 5 s, with 2 of 3,001 calls failing. So the CPU of the `db-f1-micro` carries 5 calls a second for about 8 minutes, even after a rest, which is inferred from its CPU graph: about 25% during a run until it slows, about 16% with no load and about 20% once it is held back. The nightly amount is 3 calls a second.

Run 5 met the requirements (no guest call failed; 226 of about 71,000 requests of first visits, 0.31%, got no answer) and failed on the load test's own threshold `dropped_iterations`. From 05:00:18 to 05:00:28, less than a minute into the load, one of the 2 fan web pods did not answer: its readiness check failed once at 05:00:27, it did not restart, and its memory and CPU were within their limits. Why is not known; the first four runs had no such request. The pool of the load test held exactly as many visits as can wait 10 s for an answer, so one visit could not start. It now holds one second more (`scripts/__tests__/load-test.test.ts`, "Production stops answering": without it the test drops a visit).

**3 guest calls a second pass.** Five runs of 10 minutes with 17 first visits a second, on the same day. No guest call failed, no first visit was left out and every run passed:

| Run | Load from (UTC, about) | p95 of guest calls | p95 of first visits |
|---|---|---|---|
| 1 | 06:27 | 304 ms | 253 ms |
| 2 | 06:49 | 440 ms | 189 ms |
| 3 | 07:11 | 348 ms | 248 ms |
| 4 | 07:33 | 430 ms | 255 ms |
| 5 | 11:17 | 620 ms | 256 ms |

The p95 of a run is measured from the GitHub runner. At the load balancer, run 5 took 0.6 to 1 s at the 95th percentile in its first 2 minutes and about 0.2 s after them, with no rise at the end. The CPU of Cloud SQL rose to 24% by the end of that run, close to the level at which the runs of 5 calls a second slowed, so the margin above 3 calls may be small.

### The first scheduled run (2026-12-31 UTC)

The run set to 19:05 UTC on 2026-12-30 started at 00:25:56 UTC, 09:25 in Japan (run 52870282478), and passed: p95 of guest calls 252 ms, of first visits 197 ms, nothing failed or left out. Its start is why the cluster starts the night's run now (decision 5). The CronJob `load-test-nightly` was applied to prod at 02:09 UTC and its token synced.

### The first run the cluster started (2026-12-31 19:05 UTC)

The CronJob's Job completed in 8 seconds, and the run it dispatched as `liverty-music-cluster-bot` was created at 19:05:05 UTC, 04:05 in Japan (run 53022208373). It ran on backend v1.213.0, 13 hours after the run before it, and passed: p95 of guest calls 172 ms, of first visits 238 ms, no failure among 73,272 requests, no dropped iteration, and no ERROR log of the backend or Zitadel. Cloud SQL stayed at 17% to 19% CPU, its swap rose from 226 MB to 280 MB, and 28% to 33% of its memory was used.

The run reported its own result: the job `Report the night's run` succeeded, and no Issue was open to close. `load-test-watch.yml`, started by hand at 00:51 UTC, found the run and skipped its report. Neither has opened an Issue yet; the reusable workflow both call has opened and closed the Issue `CI failing on main` in frontend.

### The artists a run asks about (from 2026-12-31)

The fan API reuses an artist's concerts for 60 seconds, across `ListByArtist` and `ListByArtists`, which asks for 5 artists at once. A run that picks from the 50 top artists only would find 75% of the reads of an artist's concerts already made at 3 calls a second and 91% at 10, so it would overstate what production holds. The share is computed for one pod and a uniform pick as n / (1 + n), where n is how often one artist is asked for in 60 seconds.

The concert calls therefore pick from the top 50 artists and the artists their similar lists name with `limit` 30: **468 artists** in production on 2026-12-31. The same computation gives 24% at 3 calls a second, 52% at 10 and 84% at the launch rate of 50. The launch traffic follows popular artists more often than a uniform pick does, so a run finds fewer reads already made than the launch will. (Corrected 2027-01-01: the shares first given here left out the artists `ListByArtists` asks for.)

`ListSimilar` is still asked for the top 50 only, in setup and in the load: it registers the similar artists not registered yet and announces each, so asking for further ones would add artists to production.

Runs before this date picked every call from the top 50, so they are not strictly comparable with later ones.

**Baseline with this mix, before the guest reads are made cheaper.** Run 52898772657, backend v1.212.0, 3 guest calls and 17 first visits a second for 10 minutes, load from about 04:08 UTC on 2026-12-31, 3.5 hours after the run before it. It passed: p95 of guest calls 318 ms, of first visits 264 ms, no failure among 73,265 requests, no dropped iteration, and no ERROR log of the backend or Zitadel.

| Cloud SQL during the run | Value |
|---|---|
| CPU | 19% to 23% (about 16% with no load) |
| Swap | 210 MB at the start, 298 MB at the end |
| Memory (`database/memory/components`) | 31% to 39% used, 6% to 11% cache, 54% to 58% free |
| Query time by query, total | 11.3 s |
| Similar list lookup (`artist_similar_mbids`, `musicbrainz.artists`) | 3.0 s, 26% (744 calls, 4.0 ms each) |
| Registered artists read by MBID | 2.0 s, 18% (764 calls, 2.6 ms each) |
| Zitadel `projections.current_states` | 1.3 s, 12% |
| Concerts, `ListByArtist` and `ListByArtists` | 0.2 s, 2% (744 calls of 0.2 ms, 152 of 0.9 ms) |

The concert queries were cheaper per call than with the top 50 only (0.9 ms and 3.1 ms in the run of 2026-12-30 11:17 UTC). The likely reason, an inference: 104 artists had an upcoming concert, the top 50 are among them, so at least 364 of the 468 have none. So in this mix the concert reads are a small part of the database time, and the 60 second reuse can take away little of it at 3 calls a second.

### The guest reads made cheaper, v1.213.0 (released 2026-12-31, backend#1216)

Every backend workload ran v1.213.0 at 05:50 UTC, and no alert had opened by 05:51. The fan API pod was ready with 0 restarts and had logged no warning or error. Its memory was 20 MiB at the start and 39 MiB after the first reads (limit 256 MiB; the pod before it used 51 MiB after 4 hours). Each of the four reads was called as a guest and answered 200: `ArtistService.ListTop` for Japan (50 artists), `ListSimilar` for the first of them (48 artists, all registered), `ConcertService.ListByArtist` (52 concerts, the same answer on a second call) and `ListByArtists` of three artists (155 concerts). What the release changes under load is measured by task 5.8. The release also carries backend#1215 and backend#1217 of `separate-display-name-from-legal-name`.

### The guest reads under load after v1.213.0 (task 5.8, 2026-12-31 and 2027-01-01 UTC)

Each run was 10 minutes with 17 first visits a second. The runs of 3 calls a second are the baseline before the release, one by hand after it and the night's run. All five passed the thresholds of the load test.

| | 3 calls/s, before | 3 calls/s | 3 calls/s, night | 5 calls/s | 10 calls/s |
|---|---|---|---|---|---|
| Run | 52898772657 | 52911625688 | 53022208373 | 53064813949 | 53071743726 |
| Backend | v1.212.0 | v1.213.0 | v1.213.0 | v1.213.0 | v1.213.0 |
| Load from (UTC) | 31st 04:08 | 31st 05:54 | 31st 19:06 | 1st 00:51 | 1st 01:52 |
| Since the run before | 3.5 h | 1.5 h | 13 h | 5.5 h | 50 min |
| p95 of guest calls / first visits (ms) | 318 / 264 | 371 / 332 | 172 / 238 | 150 / 229 | 538 / 466 |
| Failed requests | 0 of 73,265 | 0 of 73,271 | 0 of 73,272 | 0 of 74,471 | 286 of 77,465, all of first visits |
| Load balancer, median of each guest read (ms) | 156 to 175 | 155 to 168 | 108 to 123 | 106 to 121 | 136 to 150 |
| Cloud SQL CPU | 19% to 23% | 17% to 20% | 17% to 19% | 16% to 22% | 18% to 24% |
| Swap, start to end (MB) | 210 to 298 | 231 to 276 | 226 to 280 | 212 to 269 | 242 to 262 |
| Memory used (`memory/components`) | 31% to 39% | 28% to 32% | 28% to 33% | 29% to 34% | 31% to 39% |
| Query time, database `liverty-music`, all queries, 11 min | 9.8 s | 6.5 s | 6.4 s | 7.9 s | 13.7 s |
| fan API CPU, of its limit | 4% to 7% | 4% to 6% | 4% to 8% | 6% to 10% | 9% to 18% |

- **What the release changed.** At 3 calls a second the query time of `liverty-music` fell by about a third, and 5 and 10 calls a second passed once each, though on 2026-12-30 the CPU carried them for about 8 and 4.5 minutes. One run each does not show that they always pass: before the release, 5 calls a second passed 3 of 6 runs.
- **The median latency did not change much** at 3 calls a second, since it is mostly the network. The p95 is not a measure of the release: about 5% of the requests of a run take about 0.5 s more than the rest, and the p95 jumps by that much when their share crosses 5%.
- **Query time by query.** The similar list (`artist_similar_mbids`, one query since the release) takes 3.8 ms a call: 4.8 s of the query time at 5 calls a second and 9.5 s at 10, more than any other query. The query time is taken from `insights/aggregate`, which counts every query. Query Insights' figures by query were incomplete after the release: they held none of the similar list in the run of 3 calls a second and part of it in the night's run, and in no run the concert read of `ListByArtist`: the concert reads they held are as many as the `ListByArtists` calls.
- **Failed first visits at 10 calls a second.** Between 02:01:55 and 02:02:09 UTC, 286 requests of files of the fan app got no answer in 10 seconds. At 02:02:04 the fan web pod on one node failed a readiness check, and the load balancer counted 200 requests with no backend selected. The rollout of backend v1.214.0, of another change, had started at 02:01, with new pods on that node from 02:01:49. The pod did not restart; its memory rose from 86 to 121 MiB of 128 in that minute. The cause is not known. It is the symptom of run 5 of 2026-12-30, which is in step 4 of [cloud-provisioning#991](https://github.com/liverty-music/cloud-provisioning/issues/991). The guest calls all answered.
- **No ERROR log** of the backend or Zitadel in any of these runs.

**The nightly amount stays 3 guest calls a second.** One passing run at 5 and one at 10 are too few to raise it: a night that fails opens an Issue and slows sign-in, and the CPU at 10 calls a second reached 24%, about where the runs of 5 calls a second slowed on 2026-12-30. The amount is set again with the database tier (step 2 of the launch issue).

### The findings of the verification (2027-01-01 UTC)

- **Backend `v1.214.2`** ([backend#1230](https://github.com/liverty-music/backend/pull/1230)) and **`v1.214.3`** ([backend#1231](https://github.com/liverty-music/backend/pull/1231)): a shared read now gets the API's `SERVER_HANDLER_TIMEOUT` instead of 10 seconds. Every backend workload ran each release, the fan API pod was ready with 0 restarts, no alert had opened, and `ArtistService.ListTop`, `ConcertService.ListByArtist` and `ListByArtists` answered 200.
- **Frontend `v1.220.1`** ([frontend#1490](https://github.com/liverty-music/frontend/pull/1490)): `sw.js` holds no Background Sync queue and no route for `FollowService` or `ArtistService`; the new worker deletes the queue database of earlier releases, which held writes with the fan's access token. All frontend deployments ran it, ready with 0 restarts. Not verified in production: that fan-web drops a caller's `X-Client-Address` (the fan API does not log those two routes, so the Caddy test is the evidence), and that a device still run by the earlier worker replays nothing before the new one takes over, which it may.
- **cloud-provisioning** ([cloud-provisioning#1040](https://github.com/liverty-music/cloud-provisioning/pull/1040)): a night's run that is cancelled is reported. No cancelled night has happened since.

