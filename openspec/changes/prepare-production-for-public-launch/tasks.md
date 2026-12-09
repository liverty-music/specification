# Tasks

Repositories: cloud-provisioning (sections 1 to 6), frontend (task 5.1, only if fan-web's cache headers need a fix), backend (sections 7 and 8). A scenario that only production can show (a node lost, a drain, a burst from outside) is covered by an `@spec-manual` exemption that names the read-only production check that showed it; every other scenario gets an `@spec`-annotated test.

## 1. cloud-provisioning: alerts that see what a fan sees (fan/api/server/availability, fan/web/global/page-delivery, fan/web/global/hosted-login, backend/process/failure-alerts)

- [ ] 1.1 Add uptime checks (1-minute period, all regions, SSL expiry on) for the fan web app's top page, the fan API's health path and the hosted login page, each with an alert policy that fires when 2 or more regions fail for 5 minutes, and one policy on certificate expiry below 14 days (design.md decision 5); verify unit tests annotated with the scenarios "Unreachable from outside", "Top page unreachable", "Login page unreachable" and "Certificate close to expiry" assert the checks, conditions and the Chat channel
- [ ] 1.2 Add the fan API load balancer policies: 5xx share above 5% over 5 minutes with at least 20 requests, and p95 latency above 3 s for 10 minutes; verify unit tests annotated with "Server errors rise" and "Responses slow down"
- [ ] 1.3 Add the OOM-kill policy and the "fewer ready replicas than desired" policy for every continuously running backend workload, enabling GKE managed kube-state-metrics if it is off, after checking which OOM signal Autopilot exposes (design.md decision 5); keep Container Crash Loop as it is and annotate its test; verify unit tests annotated with "Restart loop", "Killed for memory", "Short of instances" and "Below its instance count"
- [ ] 1.4 Add the sign-in probe: a Zitadel machine user with no roles (Pulumi, `machine-user.ts` pattern), a synthetic monitor that requests a client-credentials token and fails on no token or more than 10 s, and an alert after 3 consecutive failures; verify a unit test annotated with "Sign-in hangs while healthy", and read-only in prod after merge that the monitor's last 3 runs passed
- [ ] 1.5 Add the platform alerts of design.md decision 6 (Cloud SQL CPU, memory and disk; concert search count above 750 a day; Stripe rate-limit errors; email send failures) and a PostHog error-spike alert beside the new-issue alerts; verify unit tests assert each condition and threshold
- [ ] 1.6 Send the billing budget's notices to the Chat channel and add a forecast threshold at 100%; verify the unit test of the budget resource
- [ ] 1.7 Merge, then verify read-only in prod: every new uptime check shows passing from all regions, and the alert policies list the new policies on the Chat channel; record what was seen in this task

## 2. cloud-provisioning: database tier and connection budget (fan/api/server/availability)

- [ ] 2.1 Change `postgres-osaka` to `db-g1-small`, drop the `max_connections: 40` flag, rewrite the connection budget comment for 2 to 4 fan-api and 2 Zitadel instances (design.md decision 1), and recompute the thresholds of Connections Near Limit and Slots Exhausted from 47; confirm from the Cloud SQL docs whether the tier change restarts the instance and write the answer into design.md; verify the unit tests of the instance and the two policies
- [ ] 2.2 Merge, then the owner runs the prod `pulumi up` at the quiet hour chosen from PostHog's sessions by hour (owner step: a prod `pulumi up`); verify read-only that `gcloud sql instances describe postgres-osaka` reports `db-g1-small` and `max_connections` 50, and that no backend process restarted more than its startup wait allows (Container Crash Loop quiet)

## 3. cloud-provisioning: two instances of fan-api and Zitadel (fan/api/server/availability, fan/web/global/hosted-login)

- [ ] 3.1 After 2.2: in the prod overlay give fan-api the topology spread (`ScheduleAnyway`, `nodeTaintsPolicy: Honor`), a `minAvailable: 1` PDB and an HPA (min 2, max 4, CPU 70%, scale-down stabilization 600 s), remove the Deployment's `replicas` so the HPA owns it, and replace the D3 comment with the new state; verify `kustomize build` of the prod overlay shows the HPA, the PDB and no `replicas` on fan-api, in a unit test annotated with "Sustained load" and "Load ends"
- [ ] 3.2 In the Zitadel prod values set `replicaCount: 2` and `pdb.enabled: true` for the API and the login Deployments, replacing the pre-launch comment; verify the rendered chart shows 2 replicas and a PDB for each
- [ ] 3.3 Merge, then verify read-only in prod: fan-api runs 2 ready Pods on different nodes when the cluster has more than one, the HPA reports its target, Zitadel's API and login each run 2 ready Pods, and Cloud SQL connections stay below 40; record the `@spec-manual` evidence for "One node is lost", "A node is drained", "One node is lost during sign-in" and the hosted-login "A node is drained" (the PDBs' `ALLOWED DISRUPTIONS` of 1 and the spread placement)

## 4. cloud-provisioning: Cloud Armor in front of the fan API (fan/api/server/rate-limiting)

- [ ] 4.1 Add the Cloud Armor security policy with the per-address rule and the five preconfigured WAF rules, all in preview (design.md decision 3), attach it through fan-api's `GCPBackendPolicy`, and add one alert per rule on previewed requests over 5 minutes with a provisional threshold; verify unit tests annotated with "Over the limit while observing", "Normal use", "Attack pattern while observing" and "Burst of matches"
- [ ] 4.2 Merge, then verify read-only in prod that the policy is attached to the fan API's backend service and that the load balancer access log records preview matches with the rule name
- [ ] 4.3 After 1 to 2 weeks of preview: read the previewed counts and the matched requests from the access log, set the per-address limit and each rule's alert threshold from them, replace both `TODO(threshold)` markers in this change's rate-limiting delta with the numbers, switch every rule to enforcing, and add the same alerts on blocked requests; verify unit tests annotated with "Over the limit once enforced" and "Attack pattern once enforced", and read-only in prod that a request with a SQL injection pattern in its query to the fan API is answered 403

## 5. cloud-provisioning: edge cache for the fan web app (fan/web/global/page-delivery)

- [ ] 5.1 Check fan-web's `Caddyfile` headers (in the frontend repository): content-hashed built files must be `public, max-age=31536000, immutable`, page documents and the service worker `no-cache`; if any differs, fix it in a frontend PR first, with a test that reads the headers from the built image's server
- [ ] 5.2 Add a `GCPHTTPFilter` that enables Cloud CDN with the origin-headers cache mode on the fan web HTTPRoute (design.md decision 4), after confirming no route on the Gateway uses IAP; verify a unit test of the rendered route annotated with "A built file asked for twice"
- [ ] 5.3 Merge, then verify read-only in prod: a second request for a built script returns a cache hit (`Age` header or the load balancer log's `cacheHit`), and after the next fan-web release a fresh browser profile loads the new release's page document; record the evidence for "Load after a release"

## 6. cloud-provisioning: Stripe objects follow the key's mode (backend/process/payment-mode)

- [ ] 6.1 Make every Stripe dynamic resource's `diff` replace on a change of the key's mode and update on a rotation within one mode (design.md decision 8); verify unit tests in `src/stripe/dynamic/__tests__` for test→live, live→live and test→test on each resource
- [ ] 6.2 Add `STRIPE_MODE=test` to the backend's prod and dev overlays (every deployed environment declares its mode; both use Stripe sandboxes) and a unit test that renders each deployed overlay and asserts the fan-web `stripePublishableKey` prefix matches that overlay's `STRIPE_MODE`; verify the test fails with a `pk_live_` key and passes as is
- [ ] 6.3 Write `docs/runbooks/stripe-livemode-cutover.md` (design.md decision 9): the live account's dashboard settings, keys into ESC, unprotecting and re-protecting the webhook endpoint, the `pulumi preview` to read, one PR for the Price ids, `pk_live_` and `STRIPE_MODE=live`, and the post-cutover purchase and refund with the owner's card; link it from `payments-legal-compliance` task 4.1 and from the `stripeWebhookAdminKey` comment in `src/index.ts`; verify a reader can follow it without other documents (link check passes)
- [ ] 6.4 Merge 6.1 to 6.3 together, then verify a prod `pulumi preview` shows no change to the Stripe resources with the sandbox keys (owner step: the prod preview needs the owner's ESC access if the session lacks it)

## 7. backend: payment-mode startup guard (backend/process/payment-mode)

- [ ] 7.1 After 6.2 is in prod: add `STRIPE_MODE` (`test` or `live`) to `pkg/config`, required outside local, and compare it with the mode of `STRIPE_SECRET_KEY` in `Validate`, failing with an error that names the variable and both modes and never the key; verify unit tests annotated with "Test key where live is declared", "Live key where test is declared", "Matching key" and "No declared mode", and that the error text holds no part of the key
- [ ] 7.2 Merge and release, then verify read-only in prod that every backend workload rolled out and started with `STRIPE_MODE=test`

## 8. backend: rate limiting per instance (fan/api/server/rate-limiting)

- [ ] 8.1 Add tests annotated with "Requests spread over two instances" and "Anonymous requests spread over two instances" that run two rate limiter instances and show each limits its own requests, keyed by user and by address, annotate the existing tests of "Authenticated user within rate limit", "Authenticated user exceeds rate limit", "Different users have independent rate limits", "Anonymous client within rate limit", "Anonymous client exceeds rate limit" and "IP extraction from X-Forwarded-For" (adding any that are missing), and update the rate limiter's doc comment to say the per-user and per-IP buckets are per instance; verify the tests pass
