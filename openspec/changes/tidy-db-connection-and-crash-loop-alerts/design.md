## Context

See proposal.md for why. Facts the decisions rest on, all checked on 2026-11-30:

- **Connection budget.** Cloud SQL `postgres-osaka` is `db-f1-micro` with `max_connections` 40 (set 2026-11-25) and `superuser_reserved_connections` 3, so 37 usable. In the 7 days to 2026-11-30, instance-wide `num_backends` (sum over databases) peaked at 31, p99 25. The pool budget table is in `src/gcp/components/postgres.ts`. No exhaustion happened after the flag change, so this change adds detection, not capacity.
- **Existing alert shape.** `monitoring.ts` has log-based policies (`conditionMatchedLog`) per workload and metric threshold policies such as `Container Crash Loop` (`kubernetes.io/container/restart_count`, ALIGN_DELTA over 1800 s, REDUCE_SUM by `namespace_name` and `container_name`, threshold above 3). The zitadel dashboard has a `num_backends` panel scoped to the zitadel database with a line at 32.
- **Crash Loop cause.** `pdcsi-node`, `gcsfusecsi-node` and `filestore-node` are GKE-managed DaemonSets in `kube-system`. Each Pod restarts `csi-driver-registrar` once at start. Autopilot (general profile `no-performance`, see `docs/runbooks/gke-autopilot-general-profile.md`) adds and removes nodes many times a day, so the per-container sum collects one restart per new node.
- **Connector built-in metrics.** `cloudsqlconn` v1.27 and `cloud-sql-proxy` 2.28 export metrics every 60 s by default to `cloudsql.googleapis.com/client/connector/*`, which needs `roles/monitoring.metricWriter`. They describe the dial layer only. The `db-proxy` Pod already passes `--enable-builtin-metrics=false`; the pinned image digest is 2.28.1, which knows the flag.
- **Gemini errors.** Official docs (`aistudio.google.com/docs/api-errors`, `/docs/billing`, `/docs/rate-limits`): prepaid balance zero is HTTP 402 `payment_required` ("Don't retry"); the spend-based rate limit (per 10 minutes) is 429 `RESOURCE_EXHAUSTED`, to wait and retry; the billing-account tier cap says only that service is paused until the next cycle, with no status. Observed in prod on 2026-09-30 (archived `cap-paid-api-spend`, design.md "Context"): the AI Studio monthly cap returned `Error 429 ... Your project has exceeded its monthly spending cap ... Status: RESOURCE_EXHAUSTED`. The backend maps 402 to FailedPrecondition and 403 to PermissionDenied (both permanent, logged ERROR by `logSearchFailure`), and retries every 429 as transient (`isRetryable`, `errors.go`).

## Goals / Non-Goals

**Goals:**
- An exhausted connection pool alerts at once, from two sides: Postgres refusing a client, and the instance nearing its limit.
- A normal node scale-up opens no `Container Crash Loop` incident.
- No unread connector metrics, no `PermissionDenied` or exporter ERROR lines from them.
- A reached Gemini monthly cap opens the existing concert search ERROR alert.

**Non-Goals:**
- Changing pool sizes, `max_connections` or the instance tier.
- Granting zitadel `roles/monitoring.metricWriter`: nothing consumes the metrics, so the permission would only keep unused data flowing.
- A new alert policy for the Gemini cap. The existing ERROR log alert already covers the workflow.

## Decisions

### D1. Two connection alerts: a log line and a metric

- **Log-based alert** on `resource.type="cloudsql_database"`, `resource.labels.database_id="liverty-music-prod:postgres-osaka"`, `logName` ending `cloudsql.googleapis.com%2Fpostgres.log`, and the text `remaining connection slots`. It is the ground truth: Postgres refused a client, whatever the cause. It fires only after a client failed.
- **Metric alert** on `cloudsql.googleapis.com/database/postgresql/num_backends`, aligned per database with ALIGN_MAX over 60 s and summed across databases with REDUCE_SUM, condition above 35 for 1 minute. It warns before the refusal: 35 leaves 2 slots of the 37. Observed peak 31 and p99 25 leave margin for rollouts without paging on ordinary load. The threshold is provisional: after two weeks of data, tighten it to the new p99 plus headroom.
- **Why both.** The metric samples once a minute, so a spike between samples can refuse a client without crossing the threshold; the log line catches exactly that case. The log line alone would tell us only after a user hit the error.
- **Rejected:** one metric alert on the zitadel panel's 32 (it saw one database of three); raising `max_connections` (not the problem: nothing exhausted since 2026-11-25).
- The metric alert uses the same notification channels and `autoClose` convention as the other policies. Both write their `documentation` for the person who receives the alert: what it means, the first things to check (a rollout in progress, which database and user hold the connections, using the `db-proxy` runbook), and what to change if it persists (pool size in `postgres.ts`, `max_connections`).

### D2. Exclude `csi-driver-registrar` in `kube-system` from Crash Loop by filter

Add `NOT (resource.labels.namespace_name="kube-system" AND resource.labels.container_name="csi-driver-registrar")` to the policy's metric filter. **Alternative:** aggregate per Pod, so a single restart per Pod never reaches 3. Rejected as larger: it changes the grouping of every container in the policy, and a Pod that crash-loops across several containers would split its count. Excluding one named GKE-managed container leaves every other container, including other `kube-system` ones, alerting. A real `csi-driver-registrar` crash loop would also restart the Pods of workloads using the volumes, which their own alerts show.

### D3. Disable the built-in metrics at the source

- **backend:** add `cloudsqlconn.WithBuiltInMetrics(false)` to the dialer options in `internal/infrastructure/database/rdb/postgres.go`. The library documents that metric failures never affect connectivity, and the option is not a behavior change for queries.
- **zitadel:** add `--enable-builtin-metrics=false` to the `cloud-sql-proxy` sidecar args in `overlays/{dev,prod}/values.yaml` and to the same container in `overlays/{dev,prod}/job-grant-db.yaml`. The `db-proxy` Pod already has it.
- **Placement of the flag.** No kustomize patch indexes into the zitadel proxy arguments (checked with a search for `args/`; only the `db-proxy` overlays do), so the flag goes after the instance name in each list.
- **Not granting `metricWriter`:** see Non-Goals.
- **`noiseFilter` entries stay.** `Monitoring exporter for Go is deprecated` and the `failed to upload metrics` shutdown line come from the exporter the connector creates. The backend change reaches prod only with the next backend release, and old Pods still print them, so the entries stay until a prod check after that release shows no such line for a week. Then the follow-up is a one-line removal; leaving them is harmless because they only hide those two known lines.

### D4. Treat a Gemini 429 saying the monthly spending cap is reached as permanent

In `internal/infrastructure/gcp/gemini/errors.go`, recognize a `genai.APIError` with HTTP status 429 whose message contains `spending cap` (case-insensitive). It is then:
- not retryable (`isRetryable` returns false), so the searchers stop retrying and return the error instead of an empty result;
- mapped by `apiErrorCode` to FailedPrecondition, the code of the depleted prepaid balance, so the workflow's `logSearchFailure` (permanent errors at ERROR) logs "concert search failed" and the existing ERROR alert fires.

**Why a message match.** Status 429 alone cannot tell the cap (needs the owner) from a rate limit (passes by itself): the documented codes are `rate_limit_exceeded`, `quota_exceeded` and `too_many_requests`, none for the cap. The message is the only distinguishing text we have, taken from the observed prod response. **Risk:** Google rewords it. Mitigation: the match is one constant with a unit test quoting the observed message, and an unrecognized 429 stays transient, which is today's behavior, never worse. The spend-based rate limit (10-minute window) has a different message and stays transient, as the docs advise.

A busy flex tier (503, 504, timeouts) and ordinary 429s are untouched and stay INFO.

## Risks / Trade-offs

- [The 35 threshold pages on ordinary load] → One minute above 35 needs about 4 more than ever observed. After two weeks, re-measure and adjust.
- [The log-based alert's filter does not match the real log line] → Verify the filter in Logs Explorer against the 2026-11-25 entries before merging, and read the same entries with `gcloud logging read`.
- [The `kube-system` filter hides a real registrar crash] → Accepted: a registrar that cannot register volumes shows as Pod startup failures in the namespaces that mount them.
- [Disabling metrics removes data someone later wants] → The metrics are one flag away; they could not see the exhaustion we had.

## Migration Plan

1. cloud-provisioning PR: alerts and Crash Loop filter, panel note, zitadel flags, runbook text. Merging runs the dev `pulumi up`; zitadel prod overlay changes sync through ArgoCD on merge and restart the zitadel Pod and the `db-grant` Job on their next run (check the Pod's rollout). The owner runs the prod `pulumi up` to create the policies.
2. backend PR: dialer option and the spend cap classification; next release picks it up.
3. Roll back by reverting the PRs; nothing is stored.
