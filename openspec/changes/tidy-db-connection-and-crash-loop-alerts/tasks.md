## 1. cloud-provisioning: connection alerts (design D1)

- [ ] 1.1 In `src/gcp/components/monitoring.ts`, add a log-based alert on the Cloud SQL `postgres.log` line `remaining connection slots` for the stack's own instance, `${projectId}:postgres-osaka` as `zitadel-monitoring.ts` writes it, with `documentation` written for the person who receives it. Verify the filter in Logs Explorer (or `CLOUDSDK_ACTIVE_CONFIG_NAME=liverty-music gcloud logging read`) returns the 2026-11-25 entries, and add a unit test of the filter string if the file has such tests.
- [ ] 1.2 In the same file, add the `num_backends` alert (ALIGN_MAX 60 s per database, REDUCE_SUM across databases, above 35 for 1 minute) with the same channels and recipient-facing `documentation` (what it means, first checks, what to change). Verify with `pulumi preview` on dev that exactly the two new `AlertPolicy` resources appear and nothing else changes.
- [ ] 1.3 In `src/gcp/components/zitadel-monitoring.ts`, change the `num_backends` panel's note to say it shows the zitadel database only and name the instance-wide alert. Verify the dev `pulumi preview` shows only the dashboard JSON change.
- [ ] 1.4 Add the two alerts to the runbook or alert list under `docs/` that already describes the others (find it with a search for an existing alert's display name), with the recipient steps. Verify the doc names both alerts and the thresholds.

## 2. cloud-provisioning: Crash Loop and connector metrics (design D2, D3)

- [ ] 2.1 In `monitoring.ts`, exclude `csi-driver-registrar` in `kube-system` from `Container Crash Loop` with the filter in D2, and comment why (GKE-managed DaemonSets, one restart per new node). Verify the dev `pulumi preview` shows only that policy's filter changing, and in prod with a read-only query that no other container's series drops out (list the series of `restart_count` before and after the filter).
- [ ] 2.2 Add `--enable-builtin-metrics=false` to the `cloud-sql-proxy` args in `k8s/namespaces/zitadel/overlays/{dev,prod}/values.yaml` and `job-grant-db.yaml`, after the instance name, with a short comment (nothing reads them; the zitadel service account has no `metricWriter`). Verify `kustomize build` (as `make` in this repository does it) renders the flag in all four places.
- [ ] 2.3 Check every other `cloud-sql-proxy` or connector use in cloud-provisioning (atlas, jobs, Deployments) for the same default. Verify with a search of `k8s/` and `src/` that each is either flagged, absent, or recorded in the PR as intentionally left.

## 3. backend: connector metrics and spend cap (design D3, D4)

- [ ] 3.1 In `internal/infrastructure/database/rdb/postgres.go`, add `cloudsqlconn.WithBuiltInMetrics(false)` to the dialer options. Verify with a unit test of the option list if the code has one; otherwise verify in prod after the release that the CronJob runs print no `Monitoring exporter for Go is deprecated` line (task 5.2).
- [ ] 3.2 In `internal/infrastructure/gcp/gemini/errors.go`, make `isRetryable` return false for a 429 whose message contains `spending cap`, `spend cap` or `credits are depleted` (case-insensitive); leave `apiErrorCode` as it is. Add table tests that quote the observed AI Studio message ("Your project has exceeded its monthly spending cap") and the other two phrases, mark which are observed and which are not in the test names or comments, and check each is not retryable and still maps to ResourceExhausted, while an ordinary 429, a spend-rate-limit 429, 503 and 504 stay retryable.
- [ ] 3.3 In the searcher tests, add a case where the model call fails with that 429 and assert the call is not retried and the error returned carries ResourceExhausted, and a case with a 503 that asserts it is retried and logged at INFO. In the `internal/usecase` tests for the concert search workflow, add a case where the searcher returns ResourceExhausted and assert `logSearchFailure` logs "concert search failed" at ERROR, and one with Unavailable that asserts INFO. In the ticket-sale searcher tests, add a case that a spend cap 429 still returns ResourceExhausted without a retry (scenario "Spend cap reached" of `search-published-sales`). Verify all pass.
- [ ] 3.4 Fix the stale comment in `ticket_sale_searcher.go` ("429 spend cap") and in `errors.go`'s spend cap line so they match design D4 (a cap arrives as a 429 whose message names it, observed for the AI Studio cap only; 403 is a different denial). Verify the comments no longer contradict the code.

## 4. Merge and release

- [ ] 4.1 Merge the cloud-provisioning PR. Verify the dev `pulumi up` run ends successfully, and ArgoCD shows zitadel in prod `Synced` and `Healthy` with the new flag in the running Pod's `cloud-sql-proxy` args (`kubectl get pod ... -o jsonpath`, read-only).
- [ ] 4.2 Ask the owner for the prod `pulumi up` (reserved step) and, after it, verify the two new policies and the changed Crash Loop filter exist and are enabled in prod Cloud Monitoring with the notification channels attached (`gcloud alpha monitoring policies list`, read-only).
- [ ] 4.3 Merge the backend PR and the next backend release (follow the repository's release step). Verify the new image runs in prod by its rollout status.

## 5. Production checks

- [ ] 5.1 After the zitadel rollout, read zitadel's logs for the period since: no `PermissionDenied` from the monitoring exporter. Show the query and an empty result.
- [ ] 5.2 After the backend release, read the CronJob logs of one full day: no `Monitoring exporter for Go is deprecated` and no `failed to upload metrics` line. When clean for a week, remove the two `noiseFilter` entries in a follow-up commit (design D3).
- [ ] 5.3 Read `Container Crash Loop` incidents for 7 days after the prod `pulumi up`: none opened by `csi-driver-registrar`. Read the `num_backends` alert's incident list at the same time and write the observed peak into this change's PR, to re-tune the 35 threshold after two weeks.
