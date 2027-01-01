## Context

See proposal.md for why. The state this design starts from (cloud-provisioning and backend `origin/main` of 2026-12-09):

- **Database.** Cloud SQL `postgres-osaka` is `db-f1-micro`, `ZONAL`, with `max_connections` raised to 40 by flag (`src/gcp/components/postgres.ts`). Its comment holds the connection budget: 21 of 37 usable slots always open at one replica per workload, up to 27 with the CronJobs, and a release that rolls every workload can briefly hold two pools per workload. cloud-provisioning#823 asks for the tier decision before fan-api runs two replicas; the owner decided `db-g1-small` for the opening, and the steps of decision 1 after it.
- **Replicas.** fan-api runs `replicas: 1` with no topology spread and no PDB (`k8s/namespaces/backend/overlays/prod/kustomization.yaml`, "pre-launch (optimize-prod-gke-cost D3)"), and Zitadel runs the chart's single replica with `pdb.enabled: false` (`k8s/namespaces/zitadel/overlays/prod/values.yaml`). Both comments already say what to restore at launch. fan-web already runs 2 replicas with a PDB (`fan-web-pdb.yaml`). Nothing uses a HorizontalPodAutoscaler. The cluster is GKE Autopilot 1.35.8 on the REGULAR channel; Deployments land on Spot by the cluster's default ComputeClass.
- **Edge.** The global external Gateway (`gke-l7-global-external-managed`) fronts every service; each Service has a `GCPBackendPolicy` for timeouts, draining and access logs. No Cloud Armor policy exists. Rate limiting is the fan API's in-process token bucket (`components/infrastructure/fan/api/server/rate-limiting`), one per Pod.
- **Alerts.** `src/gcp/components/monitoring.ts` defines 34 policies, all to one Google Chat space (`notification-channel-google-chat-alert-backend`): per-workload ERROR logs, Container Crash Loop, Cloud SQL Connection Slots Exhausted and Connections Near Limit, JetStream backlog, Workflow Needs Admin, Stripe Webhook Failures and others. There is no uptime check, no load balancer error-rate or latency policy, no Cloud SQL CPU, memory or disk policy, no OOM policy. `zitadel-monitoring.ts` has the OIDC latency policy commented out. The billing budget (10,000 JPY, `src/gcp/index.ts` §9) mails `billingAlertEmail` only. PostHog error-tracking alerts post new issues to Slack `#alert-frontend-prod`.
- **Payments.** The prod stack points at the `pannpers.dev sandbox` Stripe account (`src/index.ts`, comment on `stripeWebhookAdminKey`). The Stripe objects Pulumi manages are dynamic resources (`src/stripe/dynamic/`): Product, Price, Billing Portal configuration, webhook endpoint (`protect: true`), payment method domain and payment method preferences (whose update addresses the sandbox's configuration id). Their `diff` reports a changed `apiKey` as an update, never a replacement (`product.ts` `replaces: []`), so a live key would try to update sandbox ids in the live account and fail. The backend already refuses to start outside local without `STRIPE_SECRET_KEY` (`pkg/config` `Validate`) and checks the follow plan Price ids against Stripe at startup (cap-follows-with-fan-plans design, "Tier table lives in both apps"). Nothing checks that a key's mode matches the environment.

## Goals / Non-Goals

**Goals:**
- Every launch-day scaling action is a merged pull request prepared in advance, not a hand edit.
- An admin hears about an outage that fans see from an alert, not from a fan.
- The switch to live payments is a runbook the owner can follow in one sitting, with every check automated that can be.

**Non-Goals:**
- Switching payments to live. `payments-legal-compliance` task 4.1 does that after its legal gates.
- A distributed rate limiter. The edge limit per address bounds abuse across all instances; the per-user and per-IP buckets stay per instance (spec delta of rate-limiting).
- Spreading concert searches over days (backend#864). It stays its own issue; this change adds the alert that warns before the daily search cap is reached.
- Sign-up bot protection (see Open questions).

## Decisions

### 1. The database starts on `db-g1-small` and is raised with the traffic

**The steps** (owner, 2027-01-01). The instance stays `ZONAL`. Prices are the list prices of Osaka with the disk, 730 hours.

| step | tier | JPY a month | connections | guest calls a second it is expected to carry | raise it when the CPU stays above, for 30 minutes |
|---|---|---|---|---|---|
| 1, at the opening | `db-g1-small` | 5,640 | 50 | 25 to 35 | 35% |
| 2 | `db-custom-1-3840` | 10,559 | 100 | 70 to 95 | 60% |
| 3 | `db-custom-N4-2-4096` | 17,186 | 100 | 165 to 220 | 60%, then 4 vCPU of N4 |
| expected peak | `db-custom-4-3840` | about 950 a day | 100 | 360 to 470 | |

- **Where the calls come from.** In four load tests of production (2026-12-31 and 2027-01-01, 3 to 10 guest calls a second, `db-f1-micro`) each call a second added 0.0056 to 0.0075 vCPU to the 0.16 vCPU used with no load. The table gives the calls at which a tier reaches 70% of the CPU it can use without end, which is 50% of a vCPU for `db-g1-small` (Compute Engine "General-purpose machine family"). It is an extrapolation from 10 calls a second, without sign-up, follows and purchases, and it counts N4 as no faster than the general purpose series. The load test after each step replaces it with a measured value (task 2.5).
- **Why in steps.** The measured need of today is far below step 2, and a larger tier is a fixed cost. Step 1 to step 2 takes the instance offline for less than 60 seconds (Cloud SQL "Instance settings").
- **Why N4 and not N2 for step 3.** Google states up to 44% better price-performance for N4 than for the general purpose series on transactional workloads; its price for 2 vCPU is almost the same (16,800 JPY). N2 belongs to Enterprise Plus, where the smallest machine has 16 GB and costs 38,519 JPY; all data on the disk is 2.1 GB. C4A, C4 and C4D are not offered in Osaka.
- **Step 3 is for growth that stays.** N4 uses Hyperdisk Balanced. Moving to it "generally requires minimal downtime", but moving back to the general purpose series "can incur significant downtime" (Cloud SQL "in-place changes"), and N4 has no 1 vCPU machine. Set 3,000 IOPS and 140 MiB/s, which are included in the price: the default of 4,000 and 170 costs 4,636 JPY more a month. The smallest disk is 20 GB, so `diskAutoresizeLimit` (20) goes up with it.
- **An expected peak does not wait for an alert.** The launch traffic of 10,000 guests in 10 minutes, about 200 calls a second, is over before anyone could raise the tier. For a day when such a peak is expected, the tier goes to `db-custom-4-3840` the day before and back after it. Both changes stay within the general purpose series and its SSD, so each takes less than 60 seconds offline. At 200 calls a second it would use 33% to 43% of its CPU.
- **Accepted risk:** a peak nobody expected meets the tier of that day, and calls are slow or fail until the owner raises it.

**Each step is a pull request and a prod `pulumi up` by the owner**, from the runbook `docs/runbooks/database-tier.md` (task 2.3). The `Cloud SQL CPU High` alert opens at the share in the table, below the share the tier can sustain: an alert at 50% on `db-g1-small` would open when the tier is already used up.

**No committed use discount yet.** It fixes an amount of spend for 1 or 3 years, not a machine type, cannot be cancelled, and does not cover shared-core tiers. It is bought when step 3 is reached and the use is stable ([cloud-provisioning#991](https://github.com/liverty-music/cloud-provisioning/issues/991)).

**The connection budget fits the first step.** The `max_connections: 40` flag is dropped, so the default of each tier applies. On `db-g1-small` that is 50, 47 usable after the 3 superuser slots. The budget table in `postgres.ts` is rewritten for the new replica counts:

| workload | ceiling | instances | slots |
|---|---|---|---|
| Zitadel | 4 | 2 | 8 |
| fan-api | 3 | 2 to 4 (HPA) | 6 to 12 |
| everything else (unchanged) | | 1 | 14 |
| always on | | | 28 to 34 |
| CronJobs, worst overlap | | | 6 |
| peak | | | 34 to 40 of 47 |

The login UI (`zitadel-api-login`) holds no database connection, so its second replica costs none. The HPA's ceiling is 4 because 5 would put the peak at 43 and leave too little for a release's overlap. Raising `max_connections` by flag on the 1.7 GB tier is the next lever if the alerts fire; it is not taken now because nothing has measured this tier's memory per connection. Cloud Monitoring's "Connections Near Limit" and "Slots Exhausted" thresholds are recomputed from 47 and follow the tier from then on.

Changing the machine type restarts the instance: Cloud SQL's "Edit instances" page says an Enterprise edition instance goes offline for less than 60 seconds, and dropping the `max_connections` flag needs a PostgreSQL restart too. The Cloud SQL SLA covers an instance with high availability only, so none of the steps is covered, and Google's page on instance settings says not to use the shared-core tiers for production. The owner accepts `db-g1-small` while there are few fans. The change is applied by a prod `pulumi up` the owner runs at the hour PostHog shows the fewest sessions (the task reads it), days before the ads start. Alternative: `REGIONAL` availability. Rejected for now: it doubles the instance cost, and the restart risk it removes is a planned one.

Timing (owner, 2026-12-10): nothing that adds a fixed cost goes to production before the days just ahead of the public launch. The tier change was merged (cloud-provisioning#894) and reverted before any `pulumi up`, so it is re-applied then by reverting the revert and adding what this decision changed. Section 3 waits with it, because two instances each of fan-api and Zitadel need this tier's connection budget.

### 2. Two replicas, topology spread, PDB; HPA only on fan-api

fan-api: `replicas: 2`, a `topologySpreadConstraint` on `kubernetes.io/hostname` with `whenUnsatisfiable: ScheduleAnyway` and `nodeTaintsPolicy: Honor`, a PDB `minAvailable: 1`, and an `autoscaling/v2` HPA (min 2, max 4, CPU utilization target 70%, scale-down stabilization 600 s). These are exactly the values the D3 comment asks to restore; `ScheduleAnyway` keeps the second replica on Spot when only one Spot node exists, which the hard spread of D3 did not. The HPA owns `replicas`, so the Deployment patch drops its `replicas` field (ArgoCD would otherwise fight the HPA; `ignoreDifferences` on `/spec/replicas` is the alternative and is rejected because removing the field is enough).

Zitadel: `replicaCount: 2` and `pdb.enabled: true` in the prod values for both the API and the login Deployments, with the chart's topology spread. No HPA: the sign-in service's load is a small fraction of the fan API's, and its pool of 4 per replica is the larger database cost.

**CPU and memory first.** fan-api requests 50m of CPU in production, so an HPA at 70% would add an instance at 35m, which one instance reaches at about 10 guest calls a second (18m to 36m measured on 2027-01-01). 50 calls a second then need about 90m to 180m, an extrapolation: the request goes to 200m and the limit to 500m. fan-web reached 121 MiB of its limit of 128 MiB in the same run, when one of its two Pods failed a readiness check and 286 requests of files got no answer. The cause is not known, so the memory limit goes to 256 MiB and the CPU is set from its use in that run, and the full load test looks at it again.

Other workloads stay at one replica. They serve the admin, the organizer console or background work, and none is on the path a fan from an ad takes.

### 3. Cloud Armor through `GCPBackendPolicy`, preview first

Timing (owner, 2026-12-10): deferred to the days just ahead of the public launch, like decision 1. The policy and its alerts were merged (cloud-provisioning#896) and reverted before any `pulumi up`. It costs about 800 JPY a month for the policy and 160 JPY for each rule whether or not it sees traffic (Cloud Billing catalog, 2026-12-10).

A `gcp.compute.SecurityPolicy` (Pulumi) with:
- a `rate_based_ban`/`throttle` rule keyed on `IP`, over the fan API's host, `exceedAction: deny(429)`;
- the preconfigured WAF rules `sqli-v33-stable`, `xss-v33-stable`, `lfi-v33-stable`, `rfi-v33-stable`, `rce-v33-stable` at sensitivity 1, `deny(403)`;
- every rule with `preview: true`.

It is attached to fan-api's `GCPBackendPolicy` (`spec.default.securityPolicy`), the method GKE documents for Gateway ("Secure a Gateway"). Preview rules only log. Cloud Armor's metrics (`previewed_request_count`, `request_count`) carry only the labels `blocked` and `backend_target_name` (read from the Monitoring API on 2026-12-10), so they cannot count per rule. Each rule's matches are counted by a log-based metric on the load balancer access log (`jsonPayload.previewSecurityPolicy.priority`, Cloud Armor "Request logging"), and one alert policy per rule fires when the count over 5 minutes passes that rule's threshold. The log names only the first preview rule a request matches, and the throttle rule matches every request, so the WAF rules take priorities 1000 to 1004 and the throttle rule 2000. The provisional values are 600 requests per minute per address, 20 matches per 5 minutes for a WAF rule and 50 requests over the limit per 5 minutes. After 1 to 2 weeks the task reads the baseline, writes the per-address limit and the per-rule thresholds into the spec (replacing its `TODO(threshold)`) and the code, and sets `preview: false`, which also points each metric and alert at the enforced matches. The load balancer access log is already on for fan-api, so a preview match can be read request by request (Cloud Armor "Request logging").

Alternative: Cloudflare in front (DNS is on Cloudflare, every record `proxied: false`). Rejected: proxying would change TLS termination and the managed certificates for every host, a larger change than one policy on the existing load balancer.

### 4. Cloud CDN through `GCPHTTPFilter` on the fan web route

GKE enables Cloud CDN for a Gateway with a `GCPHTTPFilter` referenced from an HTTPRoute rule, on 1.35.2-gke.1751000 or later and the `gke-l7-global-external-managed` class (GKE "Configure Cloud CDN for Gateway"); the cluster is on 1.35.8 with that class. The filter uses the cache mode that follows the origin's `Cache-Control`, so fan-web's Caddy decides: content-hashed built files are `public, max-age=31536000, immutable`, and the page documents and the service worker are `no-cache`. The task checks the current headers of `Caddyfile` and fixes any that do not say this, because a cached page document would keep serving an old release. GKE notes that IAP and Cloud CDN cannot share a Gateway; no route uses IAP (to confirm in the task).

Page documents are not stored in the CDN: without `public` or a max-age, Cloud CDN forwards every request for them to the server. Storing them for a short time with `CDN-Cache-Control` was considered and not adopted (owner, 2026-12-10): hosts that cache pages at the edge purge them on every release, which this setup does not do, and the server is in the same country as the fans.

Two gaps found on 2026-12-10 are closed with this change. Files with unchanging names other than pages and the service worker (icons, manifest, `config-prefetch.js`) were sent without `Cache-Control`; every web server now sends `no-cache` unless a rule says otherwise. And a page opened before a release failed to open a screen whose files the release had removed; the app now reloads itself, at most once a minute (the time is kept in sessionStorage; if it cannot be written the app does not reload, so it can never loop). During start-up it reloads on any `vite:preloadError` (Vite's "Load Error Handling" guide); after start-up only when the screen being opened fails to import, because Vite reports a failed idle prefetch with the same event, and reloading then would lose what the fan had typed (found by the CI review of frontend#1264).

### 5. Alerts

Uptime checks (`gcp.monitoring.UptimeCheckConfig`, 1-minute period, all regions, SSL expiry check on): `https://liverty-music.app/`, the fan API's health path on `https://api.liverty-music.app`, and the hosted login's page on the auth host. Each has an alert policy that fires when 2 or more regions fail for 5 minutes, and one policy on `monitoring.googleapis.com/uptime_check/time_until_ssl_cert_expires` below 14 days.

Load balancer: `loadbalancing.googleapis.com/https/request_count` by `response_code_class` for the fan API's backend, as a ratio of 5xx over all above 5% for 5 minutes (with a minimum of 20 requests, through an MQL/PromQL condition).

Latency: p95 above 3 s over 10 minutes with at least 20 calls, from two log-based metrics on the load balancer's access log: all calls, and the calls over 3 s (more than 5% of them is a p95 above 3 s). `total_latencies` cannot be used, because it labels every request with the path `/`, so the fast health checks hide slow calls. `ArtistService/Search` and `ArtistService/ListSimilar` are left out because they wait for another company's API on a cache miss. The first version read `total_latencies` and stayed silent while production was slow for 11 hours on 2026-12-23 and 12-24 (cloud-provisioning#945, #946).

Workloads: GKE exposes no OOM signal that names the workload. Its system metrics have a restart count with no termination reason, its managed kube state metrics report no termination reason either (GKE "Kube state metrics", checked 2026-12-10), and the node's `OOMKilling` event names only the process. So a kube-state-metrics Deployment of our own watches the `backend` namespace only (`k8s/namespaces/kube-state-metrics`), keeping five series: `kube_pod_container_status_last_terminated_reason` and `..._terminated_reason` with `reason="OOMKilled"` for the kill, and `kube_deployment_status_replicas_available` versus `kube_deployment_spec_replicas` for a workload short of replicas. A third policy fires when those metrics stop, so the other two cannot go silent. Container Crash Loop already exists and keeps its definition (more than 3 restarts in 30 minutes); it now has a spec (failure-alerts).

Sign-in probe: an uptime check, every 5 minutes, that POSTs a client-credentials token request for a dedicated Zitadel machine user, fails when the answer has no `access_token` or takes over 10 s, and an alert after 3 consecutive failures. This exercises the token endpoint and the projections that zitadel/zitadel#10103 wedges while `/debug/healthz` stays 200. The machine user is created by the Zitadel Pulumi program with no roles. Alternative: a synthetic monitor backed by a Cloud Run function. Rejected: the uptime check can send the request, authenticate, match the body and time out by itself, so a function would only add code, a build and a service account.

Budget: the notices stay in email, with a `FORECASTED_SPEND` threshold rule at 100% beside the actual-spend rules (owner, 2026-12-10). A budget reaches a chat only through a Pub/Sub topic that Google's budget account publishes to, and the organization's `iam.allowedPolicyMemberDomains` refuses that account; Google's guidance is to exempt the project from the policy ("Set up programmatic notifications", Limitations). A chat copy of an email is not worth loosening the production project, so the relay built in cloud-provisioning#890 (topic, Eventarc trigger, Workflow, log alert) was removed.

### 6. Alerts with no spec slot

These concern the platform, not one audience or every backend process, so the spec tree has no place for them (`openspec/config.yaml` lists the slots); they are kept here and in the code's comments:

| alert | condition |
|---|---|
| Cloud SQL slow statements | more than 3 statements over 1 s in 15 minutes, for 30 minutes, from the statements PostgreSQL logs (`log_min_duration_statement`). It is the alert that tells that the database is slow, also while nobody uses the app |
| Cloud SQL CPU | `database/cpu/utilization` above the share the tier can sustain for 30 minutes: 20% on `db-f1-micro`. From decision 1 on it opens earlier, at the share of each step (35% on `db-g1-small`, 60% on a dedicated core), and tells that it is time for the next step. The first version, 80%, could not fire on a shared-core tier |
| Cloud SQL memory | `database/memory/components` usage above 85% for 15 minutes |
| Cloud SQL disk | `database/disk/utilization` above 80% |
| Budget forecast | forecast spend above 100% of the monthly budget |
| Concert search count | Google Search queries Gemini ran in 24 hours above 750 (50% of the 1,500 daily cap backend#864 cites), from a log-based metric on the `web_search_queries` field of each Gemini response the backend logs |
| Stripe API rate | `stripe_error_type=rate_limit_error` in backend logs, any in 10 minutes |
| Email sending | any one send failure the backend logs (Postmark refused the email, or could not be reached), at most one notice per 10 minutes (owner, 2026-12-10). A bounce after Postmark accepted the email is not seen: the backend receives no bounce webhook |
| PostHog error spike | a PostHog error-tracking alert on a spike of an existing issue (`error-tracking.ts`), beside the new-issue alerts |

Zitadel's own request quota is not alerted: Zitadel self-hosted has no quota unless one is configured, and none is (to confirm in the task).

### 7. Payment mode: the declared mode and the startup guard

Each deployed environment declares `STRIPE_MODE` (`test` or `live`) in its backend overlay, prod and dev alike (both point at Stripe sandboxes today, so both declare `test`; dev is stopped, so its value is kept coherent but cannot be verified); `pkg/config` makes it required outside local and compares it with every Stripe key the process reads (`STRIPE_SECRET_KEY`; the webhook signing secret carries no mode), by prefix: `sk_test_`/`rk_test_` versus `sk_live_`/`rk_live_` (Stripe "API keys"). A mismatch stops the process with an error naming the variable and both modes, never the key. Placing it in `Validate` makes it run in every process before anything serves, which is what the spec asks.

The fan web app's publishable key has the same prefixes (`pk_test_`/`pk_live_`). It is checked in cloud-provisioning, not at runtime: a unit test renders each deployed overlay (prod and dev) and asserts that its fan-web ConfigMap's `stripePublishableKey` prefix matches that overlay's `STRIPE_MODE`. A runtime check in the browser could only show an error to a fan; the test stops the merge instead.

### 8. Stripe resources recreated when the key changes mode

Each dynamic resource's `diff` reports `replaces: ['apiKey']` when the mode of the old and new key differ (the same prefix rule), and an update otherwise (a key rotated within one mode). With `deleteBeforeReplace: false`, Pulumi creates the object in the live account with the new key, then deletes the sandbox object with the key kept in its state. Dependent resources follow: a new Product makes its Prices replace, and the Billing Portal configuration and the follow plan Price ids flow to the backend's ConfigMap from the new outputs. The webhook endpoint is `protect: true`, so its replacement fails until unprotected; the runbook unprotects it for the cutover and the code keeps `protect: true`. Unit tests next to `src/stripe/dynamic/__tests__` assert the diff for test→live, live→live rotation and test→test.

### 9. Cutover runbook and live settings

`docs/runbooks/stripe-livemode-cutover.md` in cloud-provisioning lists, in order: the live account's activation (owner, Stripe Dashboard; payments-legal-compliance 1.3), dashboard-only settings in the live account (Smart Retries, cancel after the last retry, failed-payment and receipt emails, statement descriptor, business name, support email and phone, matching cap-follows-with-fan-plans 2.6 for the sandbox), the live restricted key for Pulumi and the live secret key into ESC, `pulumi state unprotect` of the webhook endpoint, a `pulumi preview` that must show replacements only for the Stripe resources, `pulumi up`, the new Price ids and the publishable key `pk_live_` and `STRIPE_MODE=live` in one cloud-provisioning PR, the rollout, re-protecting the endpoint, and the post-cutover check: the owner buys the smallest item with their own card, refunds it at once, and confirms the webhook delivered both events (Stripe Dashboard and the Stripe Webhook Failures alert quiet). Live mode has no test cards and no test clocks (Stripe "Go-live checklist"), which is why the check uses a real card. The statement descriptor and business information are dashboard settings, not code: Stripe applies the account's values when a charge sets none, and no code sets them today (checked: no `statement_descriptor` in backend).

## Risks / Trade-offs

- [A peak nobody expected meets a small tier] → Accepted by the owner (decision 1). The CPU alert, the slow-statement alert and the runbook shorten it; they do not prevent it.
- [Each tier change takes the database offline, for less than 60 seconds within a series] → Run it at the quietest hour, and for an expected peak the day before; the startup-dependencies spec already keeps every process retrying for 5 minutes.
- [A release with 2 to 4 fan-api instances can briefly hold two pools per instance] → The budget's peak (40 of 47) leaves 7 slots; the Connections Near Limit alert is recomputed; the next lever (a higher `max_connections` by flag) is written in `postgres.ts`.
- [Preview rules show what would be blocked, but an enforced rule can still refuse a real fan (a WAF false positive)] → Sensitivity 1 only, 1 to 2 weeks of preview reading the access log before enforcement, and the blocked-count alert after.
- [The per-user and per-IP limits become per instance] → Stated in the spec; the edge limit per address bounds the total.
- [A cached page document would serve an old release] → The cache follows Caddy's headers; the task verifies `no-cache` on documents and a release check after the first deploy.
- [A Spot preemption of both fan-api Pods at once] → `ScheduleAnyway` spreads them when two nodes exist; with one node both can go together, as today. Accepted with the uptime alert.

## Migration Plan

1. cloud-provisioning PRs, in order: alerts and uptime checks (nothing changes for fans); the database tier with the budget (applied by the owner's prod `pulumi up` at a quiet hour); CPU and memory of fan-api and fan-web; replicas, PDB and HPA (ArgoCD syncs on merge); Cloud Armor in preview; Cloud CDN; Stripe diff and the overlay test.
2. backend PR: `STRIPE_MODE` and the guard, merged after the cloud-provisioning PR that adds `STRIPE_MODE=test` to the prod and dev overlays (a backend without it would otherwise refuse to start).
3. After 1 to 2 weeks of preview: the thresholds PR (spec and code) and enforcement.

Rollback: each step is its own PR and reverts on its own; the database tier can be lowered again by the same `pulumi up` within the general purpose series. From N4 back to that series can take long.

## Open Questions

- **Sign-up bot protection.** Nothing protects sign-up today. Options are a challenge on the hosted login (whether Zitadel's login UI can host one was not checked), Cloud Armor reCAPTCHA Enterprise bot management on the auth host, or none until abuse is seen. It is a product decision (friction for every fan versus fake-account cleanup), so it is left to the owner and, if wanted, to a change of its own. It does not change this change's specs or tasks.
- **Gemini API spend cap.** The owner sets the monthly cap by hand (`docs/runbooks/paid-api-limits.md`, today 5,500 JPY). The amount for launch is the owner's decision; the search-count alert above warns before the daily cap either way.

## Production checks

- 2026-12-10, task 5.3 (first half): after cloud-provisioning#897, `https://liverty-music.app/assets/main-belEfx8Y.js` was answered with `via: 1.1 google`, an `age` header and `cache-control: public, max-age=31536000, immutable`, so it came from the edge cache; `/` was answered with `cache-control: no-cache` and no `age`. Still to see: a load after the next fan-web release.
- 2026-12-10, task 6.4: a prod `pulumi preview` after cloud-provisioning#895 showed no change to any Stripe resource.
- 2026-12-10, task 7.2: after backend v1.180.1, every backend Deployment ran v1.180.1 with `STRIPE_MODE=test`, ready, with no restarts (`series-image-consumer` is scaled to 0).
