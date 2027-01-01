## Why

The fan web app opens to the public this month, with ads on X and YouTube. Production was sized for two users: the database is the smallest shared-core tier (`db-f1-micro`, outside the Cloud SQL SLA), the fan API and the sign-in service run one replica each with no autoscaling and no disruption budget, nothing filters traffic in front of the API, and none of the 34 alerts tells whether a fan can actually reach the app. Paid features run against a payment-provider sandbox, and nothing is ready for the day they move to real money. Each of these is a change that is cheap now and an emergency on a launch day, so they are made before the ads start.

## What Changes

- **Database tier, raised with the traffic.** Open on `db-g1-small` (1.7 GB memory, 50 connections, about 3,700 JPY more a month) and raise it as real traffic grows: to `db-custom-1-3840`, then to `db-custom-N4-2-4096` (decided by the owner on 2027-01-01). The CPU alert opens before a tier is used up, and a runbook holds each step. For a day with an expected peak, such as an announcement, the database goes to 4 vCPU the day before and back afterwards. The connection budget and the connection alerts are rewritten for the 50 connections.
- **CPU and memory of the fan API and the fan web app.** Both are raised to what the load tests of `withstand-launch-traffic-spike` showed, before the fan API scales by its CPU use.
- **Two of each user-facing server.** The fan API and the sign-in service run two replicas spread across nodes, each with a disruption budget that keeps one serving. The fan API also scales out under load, up to a ceiling that fits the database's connection budget.
- **Edge protection in front of the API.** A security policy in front of the fan API adds a per-address request limit and the preconfigured attack-pattern rules, first in observation mode. An admin is alerted when the rules match more often than usual; after 1 to 2 weeks of observation the rules are switched to enforcing.
- **Cached static files.** The fan web app's built files are served from the load balancer's edge cache instead of from the two fan-web Pods on every request.
- **Monitoring that sees what a fan sees.** External uptime checks of the fan web app, the fan API and the sign-in page (with certificate expiry), the load balancer's error rate and latency, a probe that completes a sign-in token exchange (the sign-in service can hang while its health checks pass), database CPU, memory and disk, processes killed for memory and Deployments below their replica count, budget alerts by email (also on forecast), and a daily search-count alert below the search API's daily cap.
- **Payment livemode readiness.** Everything that lets the owner switch payments from the sandbox to live in one sitting: the provider objects Pulumi manages are recreated in the live account when the key changes mode, a startup guard stops a backend process whose payment key does not match the environment's declared mode, a cutover runbook (order of keys, Price ids and publishable key; the protected webhook endpoint), the live account's dashboard-only settings, and a post-cutover check. This change does not switch to live: `payments-legal-compliance` task 4.1 lifts that gate after its legal conditions are met.
- **In-process rate limits across replicas.** With more than one fan API replica, the existing per-user and per-IP limits apply per replica; the spec says so.

## Capabilities

### New Capabilities

- `components/infrastructure/fan/api/server/availability`: the fan API keeps serving through the loss of one replica or node, scales out under load within a ceiling, and an admin is alerted when fans cannot reach it, when its error rate or latency rises, or when it runs below its replica count.
- `components/infrastructure/backend/process/payment-mode`: every backend process that holds a payment-provider key refuses to start when the key's mode (test or live) differs from the mode its environment declares.
- `components/infrastructure/backend/process/failure-alerts`: an admin is alerted when a backend process restarts in a loop, is killed for running out of memory, or when a backend workload runs fewer ready replicas than it asks for.

### Modified Capabilities

- `components/infrastructure/fan/api/server/rate-limiting`: adds the edge per-address limit and the attack-pattern rules with their observation and enforcement modes and alerts; states that the per-user and per-IP limits apply per API replica.
- `components/infrastructure/fan/api/server/load-capacity`: adds that each fan API instance answers 50 guest calls a second in production, verified by the full load test before the launch. The requirement comes from `withstand-launch-traffic-spike`, which creates the capability with its requirements on the load test itself.
- `components/infrastructure/fan/web/global/page-delivery`: adds that built files are served from the edge cache while a new release reaches the browser on the next load, and that an admin is alerted when the app cannot be reached from outside or its certificate nears expiry.
- `components/infrastructure/fan/web/global/hosted-login`: adds that the sign-in service keeps serving through the loss of one replica, and that an admin is alerted when a sign-in cannot complete even though the service reports itself healthy.

Database, billing and third-party quota alerts concern the platform, not one audience or every backend process, so no spec slot fits them; they are listed in design.md ("Alerts with no spec slot").

## Impact

- **cloud-provisioning**: Cloud SQL tier and connection budget (`src/gcp/components/postgres.ts`), alert policies and uptime checks (`src/gcp/components/monitoring.ts`, `zitadel-monitoring.ts`), the billing budget, a Cloud Armor security policy, prod overlays of `fan-api`, `zitadel` and `fan-web` (replicas, topology spread, PDB, HPA, `GCPBackendPolicy`, `GCPHTTPFilter`), the Stripe dynamic resources (`src/stripe/dynamic/`), and runbooks under `docs/runbooks/`, a new one for the database tier among them.
- **backend**: the payment-mode startup guard in `pkg/config` and the processes that read the Stripe key.
- **Owner steps**: the prod `pulumi up` runs (they apply on merge through Pulumi Deployments only for dev), the Gemini API spend cap (set by hand, `docs/runbooks/paid-api-limits.md`), and the Stripe live dashboard settings when the owner switches to live.
- **Related changes**: `payments-legal-compliance` (owns the livemode switch, task 4.1), `cap-follows-with-fan-plans` (its task 2.6 sets the sandbox's billing settings; this change adds the live counterpart). backend#864 (spreading concert searches over days) stays its own issue; this change adds the alert that tells when the daily search count nears the cap.
- **Out of scope**: how paid plans are offered at launch (owner decision), first-load speed (frontend#1224), and sign-up bot protection, which is an open question for the owner (design.md "Open questions").
