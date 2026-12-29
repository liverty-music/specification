# Proposal: withstand-launch-traffic-spike

## Why

At the public launch many guests open the app within minutes. Four weaknesses make such a spike worse than its size, and no load test would show them before the fans do:

- **Every caller without a sign-in shares one limit.** The APIs identify a caller by the wrong address in `X-Forwarded-For`: the load balancer's own, which is the same for everyone. So all guests together get 30 calls a second, and all fans together get 10 email verifications and 10 passkey recovery requests in 60 minutes.
- **A busy database takes the API out of service.** Calls wait up to 30 seconds for a database connection. The readiness check waits behind them, fails after 10 seconds, and the load balancer stops sending traffic to an API server that works.
- **The app multiplies a failure.** A refused call is sent again up to 3 times at fixed times, so an overloaded API receives up to 4 times the calls, in step.
- **The web server compresses the same files for every visit.** With the CPU of one production instance, 17 first visits a second took 2.86 seconds at the 95th percentile, and 3.72 milliseconds once three files were compressed in advance.

## What Changes

The size of the spike this change prepares for is an assumption the owner confirms with the plan: **10,000 guests in 10 minutes**, about 17 first visits and 200 API calls a second.

- Every API takes the caller's address from the right place in `X-Forwarded-For`, for every limit and for the access log.
- A call waits at most 3 seconds for a database connection, then fails with Unavailable. An API server whose connections are all in use stays ready.
- The fan app sends a call that only reads and failed with Unavailable again once, after a random wait. It no longer resends a call that changes something, which may have taken effect before it failed; the fan sees the error and decides.
- The build compresses every text file whose content is the same for each request, not only those under `/assets/`.
- A load test of the fan API and one of the fan web server run every night, against the production images with production's CPU, memory and connection limits, and fail when an instance no longer carries its share of the spike.

Not in this change: the database tier, the number of instances, autoscaling and Cloud Armor. They add fixed cost and wait until a few days before the launch; [cloud-provisioning#991](https://github.com/liverty-music/cloud-provisioning/issues/991) lists them in order.

No screen or fan action is added or changed, so no analytics event is needed.

## Capabilities

### New Capabilities

- `components/infrastructure/backend/process/client-address`: which address identifies the caller of an API, for limits and for the access log.
- `components/infrastructure/fan/api/server/load-capacity`: how many guest calls one instance of the fan API answers, and what it does with more.

### Modified Capabilities

- `components/infrastructure/fan/api/server/rate-limiting`: the per-IP limit counts the client address, so guests no longer share it.
- `components/infrastructure/backend/process/health-probes`: a server whose database connections are all in use stays ready.
- `components/infrastructure/backend/process/request-time-limits`: the longest wait for a database connection.
- `components/infrastructure/fan/web/global/page-delivery`: files compressed in advance, and the first visits one instance serves.
- `components/usecase/user/delete`: a busy database during the wait counts as a removal that has not ended. Its longest requirement is split into four, with no other change in behavior.
- `components/infrastructure/fan/web/route/my-artists`: the one retry of a failed unfollow, which the app has today without a spec, and a later choice that replaces a waiting retry.
- `components/infrastructure/fan/web/global/app-shell`: a read that failed with Unavailable is sent again once, after a random wait; a call that changes something is not.

## Impact

- backend: `internal/infrastructure/server/ratelimit`, `internal/infrastructure/database/rdb`, the API wiring, a nightly workflow; the access log of `pannpers/go-logging`.
- frontend: `scripts/precompress.ts`, `src/services/connect-error-router.ts`, the retry of `my-artists-route.ts`, a nightly workflow.
- No proto change, no migration, no Pulumi change.
