## Context

See proposal.md for why. Facts the decisions rest on, all checked on 2026-11-30:

- **Connection budget.** Cloud SQL `postgres-osaka` is `db-f1-micro` with `max_connections` 40 (set 2026-11-25) and `superuser_reserved_connections` 3, so 37 usable. In the 7 days to 2026-11-30, instance-wide `num_backends` (sum over databases) peaked at 31, p99 25. The pool budget table is in `src/gcp/components/postgres.ts`. No exhaustion happened after the flag change, so this change adds detection, not capacity.
- **Existing alert shape.** `monitoring.ts` has log-based policies (`conditionMatchedLog`) per workload and metric threshold policies such as `Container Crash Loop` (`kubernetes.io/container/restart_count`, ALIGN_DELTA over 1800 s, REDUCE_SUM by `namespace_name` and `container_name`, threshold above 3). The zitadel dashboard has a `num_backends` panel scoped to the zitadel database with a line at 32.
- **Crash Loop cause.** `pdcsi-node`, `gcsfusecsi-node` and `filestore-node` are GKE-managed DaemonSets in `kube-system`. Each Pod restarts `csi-driver-registrar` once at start. Autopilot (general profile `no-performance`, see `docs/runbooks/gke-autopilot-general-profile.md`) adds and removes nodes many times a day, so the per-container sum collects one restart per new node.
- **Connector built-in metrics.** `cloudsqlconn` v1.27 and `cloud-sql-proxy` 2.28 export metrics every 60 s by default to `cloudsql.googleapis.com/client/connector/*`, which needs `roles/monitoring.metricWriter`. They describe the dial layer only. The `db-proxy` Pod already passes `--enable-builtin-metrics=false`; the pinned image digest is 2.28.1, which knows the flag.
- **Gemini errors.** Official docs (`aistudio.google.com/docs/api-errors`, `/docs/billing`, `/docs/rate-limits`): prepaid balance zero is HTTP 402 `payment_required` ("Don't retry"); the spend-based rate limit (per 10 minutes) is 429 `RESOURCE_EXHAUSTED`, to wait and retry; the billing-account tier cap says only that service is paused until the next cycle, with no status. Two spending caps exist on `liverty-music-prod` (archived `cap-paid-api-spend`, design.md "Context" and "Gemini spend cap through the Budget API"): the Cloud Billing budget spend cap of ¥4,000, which is the one in force, and the AI Studio cap of ¥6,000, which acts only if the budget is removed. **Observed:** the AI Studio cap, enforced on 2026-09-30, returned `Error 429 ... Your project has exceeded its monthly spending cap ... Status: RESOURCE_EXHAUSTED`. **Not observed:** any refusal by the Cloud Billing cap, so its status and text are unknown. **Unofficial leads** (Google AI Developers Forum threads, 2026, not documentation): reports of 429 with "exceeded monthly spending cap" on current projects, and of 429 with "prepayment credits are depleted" where the docs say 402. The concert search maps 402 to FailedPrecondition and 403 to PermissionDenied (permanent, logged ERROR by `logSearchFailure`), and retries every 429 as transient (`isRetryable`, `errors.go`); the ticket-sale search does not retry and maps by status, a 429 to ResourceExhausted.

## Goals / Non-Goals

**Goals:**
- An exhausted connection pool alerts at once, from two sides: Postgres refusing a client, and the instance nearing its limit.
- A normal node scale-up opens no `Container Crash Loop` incident.
- No unread connector metrics, no `PermissionDenied` or exporter ERROR lines from them.
- A Gemini refusal because a spending cap is reached or credits are depleted opens the existing concert search ERROR alert, whichever status it arrives with.

**Non-Goals:**
- Changing pool sizes, `max_connections` or the instance tier.
- Granting zitadel `roles/monitoring.metricWriter`: nothing consumes the metrics, so the permission would only keep unused data flowing.
- A new alert policy for the Gemini cap. The existing ERROR log alert already covers the workflow.

## Decisions

### D1. Two connection alerts: a log line and a metric

- **Log-based alert** on `resource.type="cloudsql_database"`, `resource.labels.database_id="${projectId}:postgres-osaka"`, `logName` ending `cloudsql.googleapis.com%2Fpostgres.log`, and the text `remaining connection slots`. It is the ground truth: Postgres refused a client, whatever the cause. It fires only after a client failed.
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

### D4. Treat a Gemini 429 that names a spending cap or depleted credits as permanent

In `internal/infrastructure/gcp/gemini/errors.go`, recognize a `genai.APIError` with HTTP status 429 whose message contains, case-insensitively, `spending cap`, `spend cap` or `credits are depleted`. For such an error `isRetryable` returns false. Nothing else changes:
- **Concert search.** `searcher.go` takes `transient` from `isRetryable`, so the call is no longer retried and no longer returns an empty result; it returns the error with the code `apiErrorCode` already gives a 429, ResourceExhausted. `isTransient` in `concert_search_workflow.go` is true only for Unavailable and DeadlineExceeded, so `logSearchFailure` logs "concert search failed" at ERROR and the existing ERROR alert fires.
- **Ticket-sale search.** Unchanged: `publishedSalesCallErr` already maps a 429 by status to ResourceExhausted without retrying (`ticket_sale_searcher.go`), which is what the `search-published-sales` scenario "Spend cap reached" and `discover-for-artist` "Search fails with a spend cap" require.
- **Code stays ResourceExhausted, not FailedPrecondition.** Mapping the cap to the prepaid-balance code would contradict those two specs for the ticket-sale path and would split one refusal across two codes. Permanence comes from not retrying and from the workflow's rule that only Unavailable and DeadlineExceeded are transient, so the code does not need to change. This is why `skip_specs` holds.

**Why a message match.** Status 429 alone cannot tell a cap (needs the owner) from a rate limit (passes by itself): the documented codes are `rate_limit_exceeded`, `quota_exceeded` and `too_many_requests`, none for a cap. The message is the only distinguishing text.

**What the phrases rest on, by strength.** `spending cap` is observed in prod (AI Studio cap, 2026-09-30). `credits are depleted` and the Cloud Billing cap's wording are not: the first is a forum report, the second is a guess that it names a cap as well (`spend cap` covers the budget's own term). So this match is verified for one of the two caps in force and unverified for the other, and the plan says so instead of claiming coverage.

**Safety nets.** (1) An unrecognized 429 stays transient, which is today's behavior, never worse. (2) The owner already gets the budget's email at 100% of the ¥4,000 cap (`paid-api-spend-cap`, "Project spend alerts"), so a missed match loses only the Slack alert. (3) Every failed call is already logged with the full error text, and [backend#980](https://github.com/liverty-music/backend/issues/980) tracks reading the first real refusal by the Cloud Billing cap and extending the match; it can be verified only when the cap is reached, so it is not a task here.

**Rejected:** treating every 429 that exhausts its retries as an ERROR. It would also alert on a long ordinary rate limit and changes the searchers' "retries exhausted, empty result" contract, which is wider than this change; reconsider if backend#980 finds the cap's text does not name the cap.

A busy flex tier (503, 504, timeouts) and ordinary 429s are untouched and stay INFO.

## Risks / Trade-offs

- [The 35 threshold pages on ordinary load] → One minute above 35 needs about 4 more than ever observed. After two weeks, re-measure and adjust.
- [The log-based alert's filter does not match the real log line] → Verify the filter in Logs Explorer against the 2026-11-25 entries before merging, and read the same entries with `gcloud logging read`.
- [The `kube-system` filter hides a real registrar crash] → Accepted: a registrar that cannot register volumes shows as Pod startup failures in the namespaces that mount them.
- [The Cloud Billing cap refuses with a text the match does not know] → Stays transient as today; the owner's budget email still arrives; backend#980 reads the first real refusal and extends the phrase list. Google rewording a known message has the same remedy.
- [Disabling metrics removes data someone later wants] → The metrics are one flag away; they could not see the exhaustion we had.

## Migration Plan

1. cloud-provisioning PR: alerts and Crash Loop filter, panel note, zitadel flags, runbook text. Merging runs the dev `pulumi up`; zitadel prod overlay changes sync through ArgoCD on merge and restart the zitadel Pod and the `db-grant` Job on their next run (check the Pod's rollout). The owner runs the prod `pulumi up` to create the policies.
2. backend PR: dialer option and the spend cap classification; next release picks it up.
3. Roll back by reverting the PRs; nothing is stored.
