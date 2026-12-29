## Context

See proposal.md for the reason. This section holds what was checked or measured, because each decision below rests on one of these facts. Everything was read or measured on 2026-12-29.

**What the load balancer sends.** It appends `CLIENT_IP,LOAD_BALANCER_IP` to `X-Forwarded-For` and "does not verify any IP addresses that precede" the two ([Google's documentation](https://docs.cloud.google.com/load-balancing/docs/https#x-forwarded-for_header)). `ClientIP` in backend `internal/infrastructure/server/ratelimit/ratelimit.go` takes the last entry, which is the load balancer's address. These limits use it:

| limit | value per client |
|---|---|
| calls without a sign-in to the fan API | 30 a second, burst 60 |
| `UserService.VerifyEmail` | 10 in 60 minutes |
| `UserService.RequestPasskeyRecovery` | 10 in 60 minutes |
| `OrganizerService.SendSignInLinks` | 10 in 60 minutes |
| scanner calls with an unknown link token | 10 in 10 minutes |

That all callers share these limits follows from the code and the documentation; it was not reproduced in production. Task 1.1 does that first.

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
- A load test of production. A single machine is one client address and would meet the limit of 30 calls a second. The launch issue has this step, with the setting to raise for it.
- Caching pages in the edge cache. The owner decided on 2026-12-10 that a release must show on the next load.

## Decisions

### 1. The client address is read by position, in one function

One function returns the client address: the second entry of `X-Forwarded-For` from the right, or the address of the connection when there are fewer than two. All limits and the access log use it. The fallback to `X-Real-Ip` goes away: the load balancer never sets that header, and a caller could.

The access log takes its `remote_addr` in `pannpers/go-logging`, which uses the first entry, the one a caller can write. The library gets an option that takes a function returning the address, because only the application knows how many proxies stand in front of it. The backend passes the function above.

- *Alternative: let the load balancer write the address into a header of its own.* This needs a setting on every backend service, and an API without it would trust a header the caller wrote. The position is documented by Google and needs no setting.
- *When it breaks.* A second proxy in front of the load balancer would shift the position. The function's comment says so, and the test "Two callers behind the load balancer" uses the documented format.

### 2. A bounded wait, and a readiness check that judges only the database

The readiness check fails because it stands in a queue that has no end. So the queue gets an end. `TracedPool` gets one way to acquire a connection, which waits at most 3 seconds; `Query`, `QueryRow`, `Exec`, `Begin` and the two repositories that go through `Raw()` for an API call (`catalog_artist_read.go`, `catalog_artist_repo.go`) use it. `Ping` waits without this limit: callers ahead of it leave after at most 3 seconds, so it gets the next connection that is given back. `Raw()` stays for the workflow engine.

When no connection is given back within the check's 10 seconds, because long queries or lock waits hold them all, the check has learned nothing about the database: the previous result stays. `Ping` reports this case with an error of its own, which it returns only when its wait ended while all connections were in use; a failed or hanging connection attempt still counts as an unreachable database. Without this rule two queries of 10 seconds would take the only instance out of service.

`ProcessClient.Await`, which reads a workflow's result again and again until its own time is over (5 seconds for an account deletion), treats a refused wait as a result that is not there yet and reads again at its next poll. Otherwise a deletion that is under way would be reported as failed.

- **3 seconds:** longer than a passing burst, shorter than the 10 seconds of the readiness check by a wide margin. The API wiring sets it; the workflow worker and jobs set none.
- **Unavailable, not ResourceExhausted:** screens show ResourceExhausted as a limit the fan reached ("too many attempts"). Unavailable is also what the 5xx alert at the load balancer counts, so an admin learns of the overload.
- *Alternative: a connection of its own for the readiness check.* It answers the readiness check but leaves fans waiting 30 seconds for a failure. It also takes one more connection for each of 5 API Pods, twice that during a release, when the budget in `postgres.ts` already reaches 30 of 37.
- *Alternative: limit the calls in progress per server.* The right number depends on how much of each call is database work, so it would need tuning per API; the wait for a connection measures the shortage itself.

Google's SRE book gives the same advice: keep queues short "which results in the server rejecting requests early" ([Addressing Cascading Failures](https://sre.google/sre-book/addressing-cascading-failures/)).

### 3. One second attempt for reads, none for writes

`createRetryInterceptor` sends a call again once after a random wait of 0.5 to 2 seconds, still only for Unavailable, and from now on only when the method is a read: its name starts with `Get`, `List` or `Search`. An overloaded API then receives at most 2 times its calls, not 4. A connection reset or a single 502 is over within that wait; an outage of minutes is not helped by 3 attempts within 1.4 seconds either. The SRE book asks for randomized backoff and a limit per request; both hold.

**Writes.** Today the app also resends writes such as `CheckoutService.Confirm`. With the bounded wait, a call can fail with Unavailable after it has already written something, so an unasked second attempt would run into its own first one. The fan sees the error instead, and repeats the action if it is still needed.

- *Alternative: mark the reads in the proto with `idempotency_level = NO_SIDE_EFFECTS`.* The option also makes the servers accept these calls over HTTP GET, which nobody asked for. The names follow the `rpc-design` rule, and a method with any other name is not resent, so a mistake is on the safe side.

**My Artists.** `my-artists-route.ts` sends a failed `Unfollow` and `SetHype` again at once, on top of the interceptor: up to 8 calls today. Both calls set a state, so they are safe to repeat. The screen keeps its one retry, sent after the same random wait as a read instead of at once: its living spec asks for the retry of a hype level, and this change's delta adds the one of an unfollow. Because the retry now waits, a later choice for the same artist drops it; otherwise a waiting Away would overwrite the Nearby picked after it. Undo needs no rule: `Unfollow` is sent only after the message with Undo is gone. A search of the app on 2026-12-29 found no other retry of a call.

A 429 without a Connect body, which Cloud Armor will send once it enforces its limit, also reads as Unavailable in Connect-ES. One attempt more is acceptable there.

### 4. The build compresses everything that is served unchanged

`scripts/precompress.ts` walks the whole build instead of `assets/`, and leaves out two kinds of files:

- **Pages (`*.html`)**, because Caddy writes them per request (`templates`).
- **`config.json`**, because each environment mounts its own file over it. Caddy would prefer the build's `config.json.br` and serve the build's configuration in production.

The Caddyfiles already have `precompressed br` on the file server, so they do not change. Change `keep-every-release-loadable` moves `start-guard.js` and `config-prefetch.js` under `/assets/`; the rule holds before and after it.

### 5. Two nightly load tests, in the repository of the code they test

Each is a GitHub Actions workflow with a daily schedule and a manual start, like `stripe-sandbox-e2e.yml`, and not a required check: a pull request does not wait for it. A failed scheduled run is reported by GitHub's own email, as for that workflow.

| | backend | frontend |
|---|---|---|
| system under test | image target `server`, with PostgreSQL 18 from `compose.yml`, the migrations and generated artists and concerts | the image of the fan web app |
| limits of the container | CPU, memory and database connections of fan-api in the prod overlay | CPU and memory of fan-web in the prod overlay |
| load | 50 guest calls a second, then 150, then 50 | 17 first visits a second |
| fails when | a scenario of `fan/api/server/load-capacity` does not hold | the scenario "First visits at the launch rate" does not hold |

- **k6**, with the `constant-arrival-rate` executor: its iterations "start independently of system response" ([k6 documentation](https://grafana.com/docs/k6/latest/using-k6/scenarios/executors/constant-arrival-rate/)), so a slow server does not lower the load it is tested with. Thresholds in the script decide pass or fail.
- **Guests at different addresses.** No load balancer stands in front, so the script writes `X-Forwarded-For` in its format, one address per guest.
- **Limits of the container, not of the runner.** The runner has more CPU than the containers may use, so its speed changes the result little. Production's network, Cloud SQL tier and load balancer are not covered; the test of production in the launch issue covers them.

When the backend does not reach 50 calls a second, look at the cause in this order: the query (`ArtistService.ListTop` is the same for all guests and can be kept in memory), then the CPU of the instance. A limit that has to rise goes into the launch issue and into the workflow, with the measured value.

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
- **A nightly test fails for reasons of the runner.** → The thresholds are far from the measured values for the web server (500 ms against 4 ms). For the API, run it 5 times before turning on the schedule and record the spread here.

## Migration Plan

1. backend: the client address goes out in a release of its own, first, because its limits affect sign-ups today. Then the bounded wait and the load test.
2. frontend: independent of the backend, one release.
3. Rollback: pin the previous release (cloud-provisioning `docs/runbooks/prod-image-tag-pinning.md`). No data or schema changes.

Change `prepare-production-for-public-launch` holds a delta of the same per-IP requirement with the wrong rule. Task 5.1 corrects it, so that its later archive does not bring the rule back.
