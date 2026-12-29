## 1. frontend: annotations

- [ ] 1.1 Point every `@spec` annotation of `global/home-area-selector` at the new capability and scenario names (stories of the selector, `test/routes/settings-route.spec.ts`, `test/components/home-area-selector.fixture.spec.ts`, `test/components/discovery-concerts.spec.ts`, `test/locales/guide-moments-copy.spec.ts`), and add one for the failed save. Verify that no annotation names a removed scenario.
- [ ] 1.2 Merge, then verify in the change worktree that `python3 scripts/check-scenario-coverage.py describe-home-area-selector-as-behavior` exits 0.
