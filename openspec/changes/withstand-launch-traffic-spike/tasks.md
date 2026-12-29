# Tasks

Order: backend (sections 1 to 3), frontend (section 4), specification (section 5). Nothing here needs the owner, a proto Release or a prod `pulumi up`.

## 1. backend: the client address, released first (backend/process/client-address, fan/api/server/rate-limiting)

- [ ] 1.1 Reproduce the shared limit in production before changing anything: from one address send `ArtistService.ListTop` 40 times a second for 10 seconds, and at the same time from a second address (`cloud-provisioning/k8s/tools/release-probe/pod.yaml`, `MODE=api`) about 10 times a second. Record in design.md how many calls of the second address were refused with ResourceExhausted. If none was, stop and find out why before 1.2
- [ ] 1.2 Read the client address as design.md decision 1 says, in one function used by the rate limiter, the per-client quotas and the unknown-token throttle, and remove the `X-Real-Ip` fallback. Verify with unit tests annotated with the three scenarios of "The client address is the one the load balancer saw", "IP extraction from X-Forwarded-For", "Another guest exceeds the rate limit", "Anonymous client within rate limit" and "Anonymous client exceeds rate limit", and with a server test annotated with "Email verifications from two addresses"; quote the failures of the new tests without the fix
- [ ] 1.3 In `pannpers/go-logging`, add an option that takes the function returning `remote_addr`, for the connect v1 and v2 interceptors, with tests, and release it. Use it in the backend for every API and verify with a server test annotated with "Forged address"
- [ ] 1.4 Merge and release. Verify in production by repeating 1.1: the first address is refused, the second is not; and the access log shows two different `remote_addr` values, neither of them the load balancer's. Record the counts in design.md

## 2. backend: the bounded wait (backend/process/request-time-limits, backend/process/health-probes)

- [ ] 2.1 Bound the wait for a database connection as design.md decision 2 says, for the fan, admin, organizer and reception APIs and the webhook server, and map it to Unavailable. Search for every other use of the pool that bypasses it (`Raw()`, `Acquire`) and list the ones left unbounded with the reason. Verify against the test PostgreSQL with tests annotated with "No connection becomes free", "A connection becomes free in time", "Slow query" and "Waiting for a workflow that is running" with "Busy database during the wait" (quote the failure of the last one without the change to `ProcessClient.Await`), and one that shows a job waits longer than 3 seconds. Annotate the tests of the other scenarios in the `usecase/user/delete` delta, and add the missing ones
- [ ] 2.2 Keep the previous readiness result when the check got no connection, as design.md decision 2 says. Verify over a real pool with a test annotated with "Long queries hold every connection" and with one annotated with "Database lost while every connection is in use" (times scaled down). Add a test of the readiness check over a real pool of 2 connections under 3 times the load it can answer, annotated with "Every database connection in use", shortened by scaling the times where it can be. Quote its failure without 2.1. Annotate the existing tests of "Database unreachable", "Shutting down" and "Concurrent checks against a slow database"

## 3. backend: the nightly load test (fan/api/server/load-capacity)

- [ ] 3.1 Write the k6 script, the generated artists and concerts, and a `make` target that starts the image with production's limits and runs it locally, as design.md decision 5 says. Annotate the script with "Share of the launch traffic" and "Three times the load". Verify that it fails when the container gets a quarter of the CPU
- [ ] 3.2 Run it 5 times and record p95, failures and the spread in design.md. If an instance misses 50 calls a second, follow the order in decision 5 until it reaches them, and add any limit that must rise to [cloud-provisioning#991](https://github.com/liverty-music/cloud-provisioning/issues/991)
- [ ] 3.3 Add the workflow `load-test.yml` with a daily schedule and a manual start. Verify that a manual run on `main` passes and that a run with a lowered CPU limit on a branch fails
- [ ] 3.4 Merge and release sections 2 and 3. Verify read-only in production that the fan API is ready and restarted 0 times, and that the 5xx alert stays quiet for 1 hour

## 4. frontend: one second attempt, files compressed in advance, the nightly load test (fan/web/global/app-shell, fan/web/global/page-delivery)

- [ ] 4.1 Change `createRetryInterceptor` and the retry of `my-artists-route.ts` as design.md decision 3 says, with one function for the wait, and verify with unit tests annotated with "The server was unavailable for a moment", "The server stays unavailable", "Checkout confirmation fails", "Hype level on My Artists", "Second attempt succeeds" and "Both attempts fail" (count the calls through the whole transport) and "Many devices fail at once" (1,000 waits drawn with a seeded random source, at least one in each tenth of the range)
- [ ] 4.2 Compress the whole build except pages and `config.json` (design.md decision 4) for the four apps. Verify with tests in `e2e/caddy` annotated with "The service worker is requested" (the service worker of the fan app, and one file outside `/assets/` for each app that has one) and "The configuration of the environment" (a different `config.json` mounted over the build's), and quote the first one's failure without the change
- [ ] 4.3 Write the k6 script for 17 first visits a second against the fan web image with production's limits, annotated with "First visits at the launch rate". Take the list of requests from the built page and service worker registration, not from a fixed list, so that it follows the build. Verify that it passes, and that it fails on the image of the release before this change
- [ ] 4.4 Add the workflow `load-test.yml` with a daily schedule and a manual start, and verify that a manual run on `main` passes
- [ ] 4.5 Merge and release. Verify read-only in production that `https://liverty-music.app/sw.js` answers with `content-encoding: br`, that its decompressed content equals the image's, and that `/config.json` holds production's API address with `accept-encoding: br`

## 5. specification: the delta of the change that waits for the launch

- [ ] 5.1 In the worktree of `prepare-production-for-public-launch`, change the per-IP requirement of its `fan/api/server/rate-limiting` delta to the text and scenarios of this change, keeping its additions on instances and the edge limit. Verify with `openspec validate prepare-production-for-public-launch --strict`, and commit and push it on that change's branch
