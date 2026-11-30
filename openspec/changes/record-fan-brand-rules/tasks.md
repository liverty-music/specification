## 1. frontend: brand and copy rules in AGENTS.md (design D1, D2)

- [ ] 1.1 Add the section "Brand expression and copy voice" right after "Designing HTML and CSS: Material Design 3" in frontend `AGENTS.md`, with the rules in design D2 and no token values. Done when the section is at most about fifteen lines, and every rule in it can be traced to D2: voice, where polite text stays, English labels, reference strings `welcome.hero` and `timetable.celebration`, the look, and the pointer to the organizer rule.
- [ ] 1.2 Add the `@material/web` bullet to the M3 section of frontend `AGENTS.md` (design D3), citing `adopt-m3-cube-ui-foundation` and material-web discussion #5642. Done when the bullet gives both reasons and names where M3 values come from instead.

## 2. frontend: reason for the FAB notch (design D3)

- [ ] 2.1 Add the comment above `.nav-bar[data-notch="true"]` in `src/components/bottom-nav-bar/bottom-nav-bar.css`: M3's navigation bar has no FAB and the bottom app bar is deprecated; the `bottom-nav-bar` spec ("Centre slot and notch around the action menu") keeps the four tabs fixed through the centre slot and requires the notch so the sunk action menu reads as resting in its socket. Done when the diff of that file is the comment alone and the PR's visual baseline job reports no changed screenshot.

## 3. frontend: flaky Storybook stories (frontend#1166; design D4, D5)

- [ ] 3.1 In `src/components/coach-mark/coach-mark.stories.ts` "Link Target", replace the final `waitFor(... overlayIsGone ...)` with a wait on `Promise.all(overlay.getAnimations().map((a) => a.finished))`, read after `hidden` is set, followed by one `overlayIsGone` assertion. Do not raise a timeout or add a retry. Done when the story passes in the PR's Storybook job in both `storybook` and `storybook-ja`, and a local run with the overlay's fade lengthened (a temporary local edit, not committed) still passes. That run shows the wait follows the transition, not a clock.
- [ ] 3.2 In `src/components/timetable-grid/timetable-grid.stories.ts` "Scrolling Up From Restored Date", move the restored anchor nearer the top as design D5 says. Leave the step and the assertions unchanged. Done when:
  - a start that is too near makes the `grew` assertion fail locally (record the index tried and the failure in design.md);
  - the chosen start passes;
  - the PR's Storybook job log shows the story's duration, recorded in design.md next to the failing run's 34 s.

## 4. frontend: merge and close-out

- [ ] 4.1 Open one frontend PR citing `OpenSpec-Change: record-fan-brand-rules`, answer every inline review comment, and merge when CI passes. Done when the PR is merged.
- [ ] 4.2 After the next scheduled `CI` run on frontend `main` passes, close frontend#1166 with a comment that links the passing run and this change's PR. Done when the issue is closed and the run is green. If either story fails again, reopen the work in group 3 instead.
- [ ] 4.3 In a local session, replace the agent memory `feedback-fan-copy-tone` with a one-line pointer to the new `AGENTS.md` section, and update its line in `MEMORY.md`. Done when the memory no longer restates the rules.
