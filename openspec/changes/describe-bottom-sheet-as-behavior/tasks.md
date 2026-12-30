## 1. frontend

- [ ] 1.1 Keep a sheet that must be answered open on a long swipe, let taps through a closing sheet, and slide
  such a sheet out when its screen closes it, with a browser test for each that fails without the fix.
- [ ] 1.2 Point the `@spec` annotations at the new scenarios, moved ones at their new capability, and add the
  tests no scenario has yet. Verify no annotation names a removed requirement's scenario.
- [ ] 1.3 Merge, then verify in the change worktree that
  `python3 scripts/check-scenario-coverage.py describe-bottom-sheet-as-behavior` exits 0.

## 2. specification

- [ ] 2.1 In this worktree, after the frontend merge and right before the archive: in the Purpose of
  `global/bottom-sheet` drop the follow action, and in that of `global/artist-filter-bar` drop "pre-selecting
  the user's followed artists". Commit them with the archive.
