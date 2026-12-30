## 1. frontend

- [x] 1.1 Show the artist's hero in a sheet opened from the Concerts view, with a test that fails without the
  fix.
- [ ] 1.2 Point the `@spec` annotations at the new scenarios, moved ones at their new capability, and add the
  tests no scenario has yet. Verify no annotation names a removed requirement's scenario.
- [ ] 1.3 Merge and release, then verify in the change worktree that
  `python3 scripts/check-scenario-coverage.py describe-remaining-fan-requirements-as-behavior` exits 0.

## 2. specification

- [ ] 2.1 Right before the archive, check the Purpose of each modified spec against its remaining
  requirements and correct what no longer holds. Commit with the archive.
