## 1. cloud-provisioning

- [ ] 1.1 In `scripts/__tests__/candidate-release-version.test.ts`, check that the first container of every Deployment and CronJob of the `backend` production overlay reads `TELEMETRY_SERVICE_VERSION` from its Pod label `app.kubernetes.io/version`, and that the Pod carries that label. Verify that the check fails when the overlay's patch is removed.
- [ ] 1.2 Annotate that test with `@spec` for `components/infrastructure/fan/web/global/app-shell` "Held release on the preview address" and "Production address while a release is held", and for `components/infrastructure/backend/process/trace-propagation` "Held fan API" and "Job of a release". Verify that `scripts/check-scenario-coverage.py state-the-release-being-served --worktree` in `specification` finds the four.

## 2. frontend

- [ ] 2.1 Add a test of the version row for each scenario of `components/infrastructure/fan/web/route/settings` "The version row shows the release in use" (`test/routes/settings-route.spec.ts` or the story of Settings). Verify that each test fails when the row's value, or its copy, is removed.
- [ ] 2.2 Verify in a browser with Playwright, against a local build whose `/config.json` is answered with a `releaseVersion` (as `e2e/pwa/pwa-release-config.spec.ts` does, because the local file has none): a guest opens Settings, the row バージョン shows that release, and a tap copies it.
