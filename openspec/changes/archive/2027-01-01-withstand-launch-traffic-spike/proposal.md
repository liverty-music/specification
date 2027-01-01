# Proposal: withstand-launch-traffic-spike

## Why

At the public launch many guests open the app within minutes. Four weaknesses make such a spike worse than its size, and no load test would show them before the fans do:

- **Every caller without a sign-in shares one limit.** The APIs identify a caller by the wrong address in `X-Forwarded-For`: the load balancer's own, which is the same for everyone. So all guests together get 30 calls a second, and all fans together get 10 email verifications and 10 passkey recovery requests in 60 minutes.
- **A busy database takes the API out of service.** Calls wait up to 30 seconds for a database connection. The readiness check waits behind them, fails after 10 seconds, and the load balancer stops sending traffic to an API server that works.
- **The app multiplies a failure.** A refused call is sent again up to 3 times at fixed times, so an overloaded API receives up to 4 times the calls, in step.
- **The web server compresses the same files for every visit.** With the CPU of one production instance, 17 first visits a second took 2.86 seconds at the 95th percentile, and 3.72 milliseconds once three files were compressed in advance.

## What Changes

The size of the spike this change prepares for is an assumption the owner confirms with the plan: **10,000 guests in 10 minutes**, about 17 first visits and 200 API calls a second.

- The load balancer writes the caller's address into a header of its own, `X-Client-Address`, and every API uses it for every limit and the access log.
- A call waits at most 3 seconds for a database connection, then fails with Unavailable. An API server whose connections are all in use stays ready.
- The fan app sends a call that only reads and failed with Unavailable again once, after a random wait. It no longer resends a call that changes something, which may have taken effect before it failed; the fan sees the error and decides.
- The build compresses every text file whose content is the same for each request, not only those under `/assets/`.
- A load test runs against production every night until the launch, with as many guest calls as today's database holds (3 a second) and the first visits of the whole spike, and fails when production no longer carries them. It stops when production is failing. Once before the launch it raised the calls, to find what gives way first: the database. After the launch it goes on with less load, and the full load is sent by hand.

- The fan API does less work for a guest's visit: a similar artist that is registered is read from Liverty Music's own record instead of the music catalog, and the concerts of an artist are read once in 60 seconds, so a guest sees a published, changed or cancelled concert within 60 seconds.

Not in this change: the database tier, the number of instances, autoscaling and Cloud Armor. They add fixed cost and wait until a few days before the launch; [cloud-provisioning#991](https://github.com/liverty-music/cloud-provisioning/issues/991) lists them in order.

No screen or fan action is added or changed, so no analytics event is needed.

## Capabilities

### New Capabilities

- `components/infrastructure/backend/process/client-address`: which address identifies the caller of an API, for limits and for the access log.
- `components/infrastructure/backend/process/database-manual-queries`: how long a query a person runs by hand on the database may take.
- `components/infrastructure/fan/api/server/load-capacity`: the load test of production stops while production is failing. How many guest calls the fan API has to answer is added by `prepare-production-for-public-launch`, which sizes production for it.

### Modified Capabilities

- `components/infrastructure/fan/api/server/rate-limiting`: the per-IP limit counts the client address, so guests no longer share it.
- `components/infrastructure/backend/process/health-probes`: a server whose database connections are all in use stays ready, and recovers from an overload without a restart.
- `components/infrastructure/backend/process/request-time-limits`: the longest wait for a database connection, and the answer to a call whose caller's time ends.
- `components/infrastructure/fan/web/global/page-delivery`: files compressed in advance, and the first visits production serves.
- `components/usecase/artist/list-top`: one read answers the calls of a country for 30 seconds, and the use case leaves out the artists not offered to fans and applies the limit.
- `components/entity/artist/list-top`: every artist with an upcoming concert is listed.
- `components/entity/artist/list-similar`, `components/usecase/artist/list-similar`: a registered similar artist is returned as it is registered, and only the others are asked of the music catalog.
- `components/usecase/concert/list-by-artist`, `components/usecase/concert/list-by-artists`: the concerts of an artist are read at most once in 60 seconds.
- `components/entity/concert/list-by-artist`: each Venue carries its coordinates when known.
- `stories/publish-an-organizer-concert`: a change shows in the lists by artist within 60 seconds.
- `components/usecase/follow/follow`: the background look-up of an artist's official site ends after 5 minutes.
- `components/usecase/user/delete`: a busy database during the wait counts as a removal that has not ended. Its longest requirement is split into four, with no other change in behavior.
- `components/infrastructure/fan/web/route/my-artists`: the one retry of a failed unfollow, which the app has today without a spec.
- `components/infrastructure/fan/web/global/app-shell`: a read that failed with Unavailable is sent again once, after a random wait; a call that changes something is not.

## Impact

- cloud-provisioning: a filter in the HTTPRoute of every API with a test that none lacks it; the load test and its nightly workflow.
- backend: `internal/infrastructure/server/ratelimit`, `internal/infrastructure/database/rdb`, `internal/usecase` (the top artists, the similar artists, the concerts by artist), the API wiring.
- frontend: `scripts/precompress.ts`, `src/services/connect-error-router.ts`.
- No proto change, no migration, no Pulumi change.
