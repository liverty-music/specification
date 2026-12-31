## 1. cloud-provisioning: time limit (components/infrastructure/backend/process/failure-alerts)

- [ ] 1.1 Raise the maximum in `scripts/__tests__/cronjob-deadline.test.ts` to 12 hours (`@spec` "Run that never finishes"), and add a test that `musicbrainz-import-app` has a limit of 12 hours (`@spec` "Slow download of the music catalog"). Verify that the new test fails before 1.2 and passes after it
- [ ] 1.2 Set `activeDeadlineSeconds` of `musicbrainz-import-app` to 43200 and state the reason in its comment (D1). Verify that the rendered production overlay has the value
- [ ] 1.3 Correct the comments that state old facts: the four hours in `src/gcp/components/postgres.ts` (D3), and in the CronJob of `listenbrainz-import` that a run stopped at its limit raises no alert (the alert `Job Failed` covers it since 2026-12-29). Verify that no other text in the repository states the old limit
- [ ] 1.4 After the merge, verify read-only that the CronJob in production has `activeDeadlineSeconds: 43200`
