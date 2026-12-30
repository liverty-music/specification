## 1. frontend

- [ ] 1.1 Replace `dismissible` and `closeLabel` in `shared/ui/snack-bar` with one optional `closeLabel` with no
  default. Verify a snack bar without it has no close button and one with it names the button.
- [ ] 1.2 Move the update offer from `src/main.ts` to a module and test that it stays, applies on its action and
  replaces the earlier offer.
- [ ] 1.3 Point the `@spec` annotations at the new scenarios and annotate the tests of the rest.
- [ ] 1.4 Merge, then verify in the change worktree that
  `python3 scripts/check-scenario-coverage.py describe-snack-bar-as-behavior` exits 0.

## 2. specification

- [ ] 2.1 In this worktree, after the frontend merge and right before the archive: name "A snack stays clear of
  floating controls" in the `route/discovery` scenario "A snack bar is open", and drop "applies updates silently
  before user interaction" from the `global/service-worker` Purpose. Commit them with the archive.
