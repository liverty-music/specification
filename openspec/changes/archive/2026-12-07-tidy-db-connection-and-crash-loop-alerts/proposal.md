## Why

The prod alert review of 2026-11-23..30 found four problems in what alerts us:

- **No alert fires when Postgres runs out of connection slots.** Cloud SQL (`db-f1-micro`) allows 37 usable connections (`max_connections` 40, 3 reserved). During rollouts, an old Pod keeps its pool while the new Pod opens its own, and clients then got `remaining connection slots are reserved ...`. The only trace was other alerts firing later. The one existing `num_backends` view is a dashboard panel for the zitadel database alone.
- **`Container Crash Loop` opens an incident on a normal node scale-up.** GKE-managed DaemonSets in `kube-system` restart `csi-driver-registrar` once at start on every new node. The policy sums restarts by namespace and container across all Pods, and Autopilot adds and removes nodes many times a day, so the sum passes the threshold with no real crash.
- **The Cloud SQL connector built-in metrics are noise.** Nobody reads them, they cannot see the slot exhaustion above (it happens inside Postgres after the connection is dialed), the CronJobs print a deprecated-exporter ERROR line on every run, and zitadel logs `PermissionDenied` because its service account has no `roles/monitoring.metricWriter`.
- **A reached Gemini spending limit can be retried as a busy tier and never alert.** Two caps exist on the generative AI service: the Cloud Billing budget spend cap (¥4,000, the one in force) and the AI Studio cap (¥6,000). The AI Studio cap returned HTTP 429 `RESOURCE_EXHAUSTED` ("Your project has exceeded its monthly spending cap") in prod on 2026-09-30. What the Cloud Billing cap returns had not been observed when this was planned; it answered 403 on 2026-11-30 (design D4, "Corrected on 2026-12-04"). The backend treats every 429 as transient, retries, and logs INFO, so the owner is not told in Slack that discovery has stopped for the month (the owner does get the budget's own email). An empty prepaid balance (402) already alerts.

## What Changes

- Add two alerts on Cloud SQL connections: one on the Postgres log line `remaining connection slots`, one on instance-wide `num_backends` above 35 for one minute (provisional threshold). Their documentation is written for the person who receives the alert.
- Say, in the code comment of the zitadel dashboard panel, that it shows one database, and point to the instance-wide alerts. (A longer label on the panel itself was tried and dropped: Pulumi recorded it without changing the live dashboard.)
- Make `Container Crash Loop` ignore the `csi-driver-registrar` container, which only `kube-system` runs. Other `kube-system` containers still count.
- Turn off the connector built-in metrics everywhere the connector or proxy runs: the backend dialer, the zitadel `cloud-sql-proxy` sidecar and the zitadel `db-grant` Jobs (the `db-proxy` Pod already has it off).
- Treat a Gemini 429 whose message says a spending cap is reached or prepaid credits are depleted (and is not a temporary rate limit) as permanent: no retry, logged at ERROR by the concert search, so the existing ERROR log alert fires. Ordinary 429 rate limits and the busy flex tier (503, timeouts) stay transient and INFO.

## Capabilities

### New Capabilities
<!-- none -->

### Modified Capabilities
<!-- none: no requirement changes. The change moves alert and metric configuration and classifies one more
     Gemini error as permanent. The spend cap itself, and that a refused call stores nothing, are unchanged
     in `components/infrastructure/backend/process/paid-api-spend-cap`. -->

`skip_specs: true` is set in `.openspec.yaml`.

## Impact

- **cloud-provisioning**: `src/gcp/components/monitoring.ts` (two new alert policies, Crash Loop filter), `src/gcp/components/zitadel-monitoring.ts` (panel note), `k8s/namespaces/zitadel/overlays/{dev,prod}/values.yaml` and `job-grant-db.yaml` (proxy flag), `docs/` runbook text for the new alerts. Merging to `main` runs the dev `pulumi up`; the prod `pulumi up` is the owner's step, and the prod overlays sync through ArgoCD on merge.
- **backend**: `internal/infrastructure/database/rdb/postgres.go` (one dialer option), `internal/infrastructure/gcp/gemini/errors.go` (spend cap classification) with unit tests. Ships with the next backend release.
- **Not in scope**: connection pool sizes and `max_connections` (measured fine in the 7 days), the cancellation handling of backend#978, the Artist Refresh triage, Concert Discovery (fixed by the flex tier move).
