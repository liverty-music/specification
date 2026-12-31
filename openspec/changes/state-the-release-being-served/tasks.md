## 1. cloud-provisioning

- [ ] 1.1 Annotate `scripts/__tests__/candidate-release-version.test.ts` with `@spec` for `components/infrastructure/fan/web/global/app-shell` "Held release on the preview address" and "Production address while a release is held", and for `components/infrastructure/backend/process/metrics-export` "Held fan API". Verify that `scripts/check-scenario-coverage.py state-the-release-being-served --worktree` in `specification` finds the three.

## 2. frontend

- [ ] 2.1 Add a test of the version row for each scenario of `components/infrastructure/fan/web/route/settings` "The version row shows the release in use" (`test/routes/settings-route.spec.ts` or the story of Settings). Verify that each test fails when the row's value, or its copy, is removed.
- [ ] 2.2 Verify in a browser with Playwright, against a local build: a guest opens Settings, the row バージョン shows the release of `/config.json`, and a tap copies it.
