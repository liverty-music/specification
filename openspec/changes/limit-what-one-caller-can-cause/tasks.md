Each code task lands its tests, one per scenario of the specs it names, marked with the scenario.

## 1. specification: maximum lengths

- [ ] 1.1 Give every string of a fan request a `max_len` (`components/infrastructure/fan/api/server/request-size`). Verify that CI reports no breaking change, and that a listing of the fan requests in the pull request shows no string without one.
- [ ] 1.2 Cut the proto Release. Verify that the generated Go and TypeScript packages of that version can be installed.

## 2. backend: limits

- [ ] 2.1 Read-only in production: list the hosts of the stored push subscriptions again, and the size of the largest notices from Stripe in its event log. Record the results in design.md; stop and ask the owner if a host in use is not in decision 9.
- [ ] 2.2 Migration for `limited_actions` with its grants, and the removal of old rows in the daily maintenance. Verify with a migration test and with one test for "Old LimitedAction".
- [ ] 2.3 Entity LimitedAction and `Record` (`components/entity/limited-action`, `components/entity/limited-action/record`). Verify "Ten calls at once" and "User deleted" against PostgreSQL.
- [ ] 2.4 Move the three in-memory limits to LimitedAction and add the limits per address and per day to `components/usecase/email-verification/create`. Remove `slidingWindowLimiter`. Verify that the existing tests of `usecase/user/request-passkey-recovery` and `usecase/organizer/send-sign-in-links` pass against the new count.
- [ ] 2.5 The limits of `components/usecase/artist/search` and `components/usecase/artist/list-similar`, with the error log line an admin is alerted by.
- [ ] 2.6 The order and the limits of the two daily runs, and the limit on searches fans start (`components/entity/follow/list-all`, `components/entity/concert-search`, `components/entity/concert-search/list-by-artists`, `components/usecase/concert/search-new-concerts`, `search-new-concerts-on-first-follow`, `components/usecase/ticket-sale/discover-for-artist`, `discover-on-tracking`). Verify the order against PostgreSQL, and with a simulated run over 60 days with 500 followed artists that no artist waits more than 2 days longer than another one of its interval.
- [ ] 2.7 `components/entity/push-subscription` and `create`: one function for host and device family, at most 10 per fan. Verify "Two new browsers at once" against PostgreSQL.
- [ ] 2.8 The lower limit per signed-in fan and the size limits (`components/infrastructure/fan/api/server/rate-limiting`, `request-size`, and `components/adapter/fan/api/webhook/payment-events`).

## 3. backend: payments and release

- [ ] 3.1 List every transaction in `internal/usecase` whose body calls an external port, and record the list in design.md (decision 6).
- [ ] 3.2 `start-follow-plan` and the order shared with `ApplyEmailChange`; every other place 3.1 found (`components/infrastructure/backend/process/database-waits`). Verify "Slow payment provider" with a payment provider that answers after 20 seconds and a pool of the production size, and that every existing scenario of `components/usecase/follow-plan/subscribe` and `components/usecase/user/apply-email-change` still passes.
- [ ] 3.3 PaymentAttempt in the three `AuthorizeCard` and in `Subscribe`. Run the Stripe Sandbox E2E; it must pass.
- [ ] 3.4 Cut the backend release. Verify read-only in production that the migration is applied, the rollout is complete, the next daily runs log how many searches they started, and the nightly load test passes.
- [ ] 3.5 When 2.1 found subscriptions with another host, merge a migration that deletes them, after the rollout of 3.4. Verify read-only in production that none is left.
- [ ] 3.6 File an issue for the week after the launch: count the refused calls per limit in the access log and the artists the daily run leaves, and adjust the numbers. Verify that the issue names the queries.

## 4. frontend: answers of the new limits

- [ ] 4.1 Upgrade the generated package, and check every screen that calls a method with a new limit (the email sheet, the plan list, checkout, lottery entry, resale entry, Settings notifications, follow and hype): a ResourceExhausted answer shows a message that says to try later, not that the thing was not found. Verify with one component test per screen that lacks it today.
- [ ] 4.2 Limit the search field to 100 characters. Verify with a component test and, in a local build with Playwright, by pasting 200 characters.
- [ ] 4.3 Release the fan web app. Verify in production that a search, a follow and a hype change work.

## 5. specification: diagrams

- [ ] 5.1 Update the Purpose diagrams of `components/usecase/concert/search-new-concerts`, `components/usecase/ticket-sale/discover-for-artist` and `components/usecase/follow-plan/subscribe`. Verify with `openspec validate --strict`.
