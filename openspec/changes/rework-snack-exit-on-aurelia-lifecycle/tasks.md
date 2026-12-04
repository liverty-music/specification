## 1. frontend: display timer (design D4)

- [ ] 1.1 Add `shared/ui/snack-bar/display-timer.ts` (`DisplayTimer`: remaining time, pause reasons held, hovered, focused and scrolling, `start`, `pause`, `resume`, `stop`, a callback when the time runs out) and its unit spec, and make `SnackItem` use it. Covers the scenarios "Holding pauses the timer", "A moving swipe pauses the timer" (fan snack-bar), "Pointer over a snack with an action" and "Focus inside a snack", which the spec annotates. Verify the new spec and the existing `snack-item.spec.ts` pass with fake timers.

## 2. frontend: exit in `detaching` (design D1, D2)

- [ ] 2.1 Move the exit motion into `SnackItem.detaching()` (stop the timer, `hidePopover()`, dispatch `snack-leaving` with `{ done }`, return `done`), and remove `leaving`, `leavingChanged`, `leave()` and `snack-exited`. In `SnackBar`, dismissing or parking the shown snack empties `snacks`, `snack-leaving.trigger` records `done`, and `showNext` waits for it; remove `onExited` and `leaving`. Update `snack-bar.spec.ts` and `snack-item.spec.ts`: the next snack is not shown before `done` settles ("A second snack waits", "Waiting snacks keep their order", "Replacing an earlier snack", "The update snack gives way"), and `detaching` resolves after the animations finish and at once when there are none ("DOM cleanup after exit transition", "Reduced motion preference").
- [ ] 2.2 Check the snack-bar stories in `storybook` and `storybook-reduced-motion` (`npm run test-storybook -- shared/ui/snack-bar`): `Queue`, `ExitMotion`, `RisesAndSinks` and `AboveOpenDialog` pass unchanged, and `Queue` still finds no frame with two snacks in the document.

## 3. frontend: swipe judged at rest (design D3)

- [ ] 3.1 Judge a swipe in `onScrollEnd()` with a pure ratio function, and remove `observe()`, the IntersectionObserver and `updateVisibility`. Unit-test the ratio function and that `onScrollEnd` dismisses only past the dismiss point after the fan touched or scrolled the snack ("Swipe past the dismiss point", "Short swipe").
- [ ] 3.2 In `snack-bar.stories.ts`, make `SwipePastHalf` assert the new scenario "A swiped snack leaves cleanly": the dismiss (`record.dismissals`) is counted only after the swipe scroller's `scrollend`, and the story fails on any error the page raises while the snack leaves (an `error` listener on the window). Verify `SwipePastHalf`, `ShortSwipe`, `SwipeUpdateSnack` and `HoldPausesTimer` pass in `storybook` and `storybook-reduced-motion`.

## 4. frontend: convention (design D5)

- [ ] 4.1 Add the rule to the frontend `AGENTS.md` "Aurelia 2 Conventions": entry and exit motion run in `attaching` and `detaching` and return the animation's completion (link the Aurelia animation guide), and a component is removed because its parent's state changed, never in response to a custom event it dispatches (an event may report that an exit started, as `snack-leaving` does). Verify by reading the section.

## 5. Close-out

- [ ] 5.1 The frontend pull request cites `OpenSpec-Change: rework-snack-exit-on-aurelia-lifecycle` and the store commit, and lists the snack-bar scenarios its tests annotate. Before merging, rerun its `Storybook Component Tests` job until it has passed 20 times in all (`gh run rerun`, reading each attempt's job log through `gh api --allow-escape-sequences .../actions/jobs/<id>/logs`): no log may contain `overrideContext`. Record the attempts in the pull request. If one does, stop and follow design Risks.
- [ ] 5.2 After the merge and release, read the next nightly `CI` run on `main` (`gh run list --workflow CI --event schedule --branch main`): it passes with no unhandled error. In production, with Playwright at a phone size against the deployed fan app, open a screen that shows a snack to a guest (find one by reading which screens publish a `Snack` without sign-in), swipe the snack past half, and check that it is dismissed and that the page reports no `pageerror` (uncaught errors are not sent to PostHog: `capture_exceptions: false` in `analytics-service.ts`).
