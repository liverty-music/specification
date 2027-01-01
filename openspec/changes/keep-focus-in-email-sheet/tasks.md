## 1. frontend

- [ ] 1.1 In `test/components/email-verification-sheet.fixture.spec.ts`, give the tests "moves the focus to the
  address field for another address", "... once a code is sent to another address", "... once a code is sent
  again", "moves the focus to the step's field once a failed read is tried again" and "moves no focus to a field
  when the sheet opens" the `@spec` titles of "Address step opened", "Code sent to another address", "Code sent
  again", "Step read again" and "Sheet opened". Merge, then verify in the change worktree that
  `python3 scripts/check-scenario-coverage.py keep-focus-in-email-sheet` exits 0.
