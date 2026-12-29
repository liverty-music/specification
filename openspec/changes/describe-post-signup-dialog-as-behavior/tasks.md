## 1. frontend: annotations

- [ ] 1.1 Point the `@spec` annotations of the renamed scenarios at their new names ("aria-label follows active locale" becomes "The dialog's name follows the language", "Translation key parity" becomes "Every line exists in both languages"), and add one for "Sign Up chosen with an existing account" on a test of the callback with an existing account. Verify no annotation names a removed scenario.
- [ ] 1.2 Merge, then verify in the change worktree that `python3 scripts/check-scenario-coverage.py describe-post-signup-dialog-as-behavior` exits 0.
