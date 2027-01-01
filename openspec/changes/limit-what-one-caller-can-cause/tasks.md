Each code task lands its tests, one per scenario of the specs it names, marked with the scenario.

## 1. specification: maximum lengths

- [x] 1.1 Give every string of a fan request a `max_len` (`components/infrastructure/fan/api/server/request-size`). Verify that CI reports no breaking change, and that a listing of the fan requests in the pull request shows no string without one.
- [x] 1.2 Cut the proto Release. Verify that the generated Go and TypeScript packages of that version can be installed.

## 2. backend: limits

- [x] 2.1 Read-only in production: list the hosts of the stored push subscriptions again, and the size of the largest notices from Stripe in its event log. Record the results in design.md; stop and ask the owner if a host in use is not in decision 9.
- [x] 2.2 The limits per address and per day of `components/usecase/email-verification/create`, with `slidingWindowLimiter`.
- [x] 2.3 The limit of `components/usecase/artist/search` and `components/usecase/artist/list-similar` (`components/entity/artist`, `components/entity/artist/count-registered-since`), with the error log line an admin is alerted by. Verify with `EXPLAIN` that the count uses the primary key.
- [x] 2.4 The order and the limit of the daily run, and the limit on a follow (`components/entity/follow/list-all`, `components/entity/concert-search`, `list-by-artists` and `count-since`, `components/usecase/concert/search-new-concerts`, `search-new-concerts-on-first-follow`). Verify the order against PostgreSQL, and with a simulated run over 60 days with 500 followed artists that no artist waits more than 2 days longer than another one of its interval.
- [x] 2.5 `components/entity/push-subscription` and `create`: one function for host and device family, at most 10 per fan. Verify "Two new browsers at once" against PostgreSQL.
- [x] 2.6 The lower limit per signed-in fan and the size limits (`components/infrastructure/fan/api/server/rate-limiting`, `request-size`, and `components/adapter/fan/api/webhook/payment-events`).

## 3. backend: starting a paid plan, and release

- [x] 3.1 List every transaction in `internal/usecase` whose body calls an external port, and record the list in design.md (decision 6).
- [x] 3.2 `start-follow-plan` with the migration that lets the fan API start it, and the order shared with `ApplyEmailChange`; every other place 3.1 found (`components/infrastructure/backend/process/database-waits`, `components/entity/follow-plan/get-subscription`, `components/infrastructure/backend/process/database-decisions`). Verify "Slow payment provider" and "One fan repeats a call" with a payment provider that answers after 20 seconds and a pool of the production size, and that every existing scenario of `components/usecase/follow-plan/subscribe` and `components/usecase/user/apply-email-change` still passes. Remove the exception for Stripe under the User lock from the backend's `AGENTS.md`.
- [ ] 3.3 Cut the backend release, after the Stripe Sandbox E2E has passed. Verify read-only in production that the migration is applied, the rollout is complete, the next daily run logs how many searches it started, and the nightly load test passes.
- [x] 3.4 When 2.1 found subscriptions with another host, merge a migration that deletes them, after the rollout of 3.3. Verify read-only in production that none is left. Not needed: 2.1 found none, and after the release all 7 stored subscriptions are on `fcm.googleapis.com`.
- [x] 3.5 File an issue for the week after the launch: count the refused calls per limit in the access log and the artists the daily run leaves, and adjust the numbers. Verify that the issue names the queries. Filed as #1860.
- [x] 3.6 After the rollout of 3.3, merge a backend migration that revokes from `fan_api` the INSERT and UPDATE on `app.follow_plans` that only the release before `start-follow-plan` used, and empty `waiting` of `internal/testutil/dbprivilege`. Verify that the privilege test passes and, read-only in production, that the migration is applied. Applied: `20270101180056`.
- [x] 3.7 `forget-removed-customer`: a removal leaves no email address on the Stripe Customer, also when one was being written (`components/usecase/user/delete`). Verify with tests on the workflow engine that interleave the removal with `apply-email-change` and with `start-follow-plan`, failing without the fix. Goes into the release of 3.3.

## 4. frontend: answers of the new limits

- [x] 4.1 Upgrade the generated package, and check every screen that calls a method with a new limit (the email sheet, the artist search, the plan list, Settings notifications, follow and hype): a ResourceExhausted answer shows a message that says to try later, not that the thing was not found. Verify with one component test per screen that lacks it today.
- [x] 4.2 Limit the search field to 100 characters. Verify with a component test and, in a local build with Playwright, by pasting 200 characters.
- [ ] 4.3 Release the fan web app. Verify in production that a search, a follow and a hype change work.

## 5. cloud-provisioning: metrics of the sign-in service

- [x] 5.1 Turn the metrics endpoint off (`components/infrastructure/fan/web/global/hosted-login`). Verify from outside that it answers 404 and that the sign-in probe still succeeds.

## 6. specification: diagrams

- [x] 6.1 Update the Purpose diagrams of `components/usecase/concert/search-new-concerts` and `components/usecase/follow-plan/subscribe`. Verify with `openspec validate --strict`.
