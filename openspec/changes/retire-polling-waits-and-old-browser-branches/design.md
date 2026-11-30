## Context

See proposal.md for why. What the investigation of frontend `main` (e47a1bd) established:

- `ScrollingUpFromRestoredDate` runs 28 steps, not the 400 its loop allows. Each step costs one `scrollBy(-240)` and a `settled()` wait: at least three `requestAnimationFrame` turns until scroll position, scroll height and date count stop changing. That wait is 97% of the loop (1.37 s of 1.42 s locally). The story also spends about 2 s before `play` starts (render and mount), which this change does not touch.
- `scrollend` fired on all 28 `behavior: 'instant'` scrolls in Chromium, once per scroll, including the three where earlier dates were added.
- The window grows through an `IntersectionObserver` rooted at the scroll container with `rootMargin: '50% 0px'` on a top and a bottom marker (`timetable-grid.ts`, `observeEdges`, `onEdgesSeen`). The growth is reported after layout, later than `scrollend`, so `scrollend` alone does not say the list has grown.
- On this machine the coach-mark fade ends at about 200 ms, with 80 busy loops on 8 cores as well. The overlay is already `hidden=true` with its animation running when `LinkTarget` starts waiting.
- The repository records a browser floor in four places, and they disagree. Two specs require "the current and previous major versions of Safari on iOS and Chrome on Android" (`fan/web/route/tickets` and `organizer/web/route/scanner`, requirement "Supported browsers"). A comment at `tsconfig.json:10-14` cites Vite's default build floor (Chrome and Edge 107, Firefox 104, Safari 16). The build `target` is ES2022 and `lib` is ES2022. `AGENTS.md` and `browserslist` say nothing. None is enforced, and CI's WebKit is Playwright's 27.2 (`node_modules/playwright-core/browsers.json`), so nothing older is tested. The bottom-sheet spec names Firefox as an engine (its scenarios on `scrollsnapchange` and on scroll-driven animations).
- The Safari "previous major" the specs require is 26.x, which includes 26.0 and 26.1. Those two lack `scrollend` (it shipped in 26.2), which is what the `'onscrollend' in window` branches serve.
- `test/setup.ts` stubs `ResizeObserver` for jsdom but not `IntersectionObserver`; some specs stub it themselves.
- `.storybook/transitions-ended.ts` (awaits `Animation.finished`) and `.storybook/motion.ts` already exist and are used in about 25 places.

## Goals / Non-Goals

**Goals:**
- Every wait in a changed test ends on an event or condition the browser reports, bounded only by a failure deadline that is generous and says what was awaited when it expires.
- The supported browsers are written down once, and no code branches on a version below them.

**Non-Goals:**
- Raising `testTimeout` (30 s), adding retries, or reducing what a story asserts. The loop's two assertions (earlier dates are added more than once; no date drifts by 2 px) stay.
- Anything that changes what a fan sees or does.
- The bottom sheet's focus trap and `inert` walk (held by `replace-handrolled-with-platform`, section 7), and the `startViewTransition` guards (see Open Questions).

## Decisions

**1. Wait by kind of signal.**

| What is awaited | Signal | Not |
|---|---|---|
| A scroll | `scrollend`, with the listener registered before the scroll is issued | frame counting, `pause(n)`, polling `scrollTop` |
| A transition or animation | `transitionsEnded(el)` (awaits each `Animation.finished`) | `waitFor` with the default 1 s bound, `setTimeout(CSS duration)` |
| A state the component changes later (a class, a list, an attribute) | `waitFor` with an explicit `timeout` in stories; web-first assertions (`expect(locator)...`) in Playwright | `expect(await x).toBe()` once, hand-written loops |
| That something does *not* happen | a bounded absence check, kept as is | none; these are legitimate |

Alternatives: keep the rAF pollers and only raise their bounds (rejected: the cost is the frames themselves, and the bound stays a guess); `expect.poll` everywhere (the stories' idiom is `waitFor` from `storybook/test`, which the experiment used; Vitest's `expect.poll` is for plain Vitest specs).

**2. One shared scroll helper in `.storybook/`.** It takes the scroll element and an action, registers `scrollend` first, runs the action, and resolves when the event arrives. `scrollend` is not sent when the position does not change, so the helper rejects after a generous deadline (10 s, the bound `scrollAtRest` has today) with a message saying a scroll that moves nothing was awaited, instead of hanging until the 30 s test limit. Alternatives: let each story add its own listener (that is how the same wait became three different copies); check `scrollTop` synchronously for a no-move (rejected: smooth scrolls do not move synchronously).

**3. "Has the list grown" is decided by the test and then awaited.** After `scrollend`, the story checks whether the top marker is within the observer's reach (its bottom edge above the scroll box's top by less than half the box's height) and, while it is and earlier dates remain, waits for the first date to change. This is what the experiment ran; it gave the same three growths and the same drift values as the old wait. The reach is the component's own `rootMargin`, so the component exports it as a constant that the observer and the story both use; today the story would carry a copy of `50%`. Alternative: the component announces growth with an event or attribute (rejected: product code that exists only for a test, and the geometry is deterministic).

**4. A coach-mark wait is two steps.** Await `transitionsEnded(overlay)`, then assert `overlayIsGone`. Where the overlay is hidden a task after the click (the pointer-event stories), first wait for `overlay.hidden`, because `getAnimations()` is empty until then and `transitionsEnded` would return at once. `LinkTarget` is already hidden when it waits, so it needs only the first step.

**5. Supported browsers: the latest release of Chrome, Safari and Firefox, on the latest OS.** The owner decided this on 2026-11-30, knowing that two specs say "current and previous major". The two requirements are product behavior (what a fan's phone must be able to do), so they are narrowed by MODIFIED deltas in this change; the project rule for the rest of the app goes in the frontend's `AGENTS.md` (store `CLAUDE.md`: code conventions are outside specs). Without the deltas, the policy, the code and the specs would contradict each other. The scenarios already say "the current iOS" and "the current Android", so only the requirement sentence changes. Consequences, by reading the code:

- Accepted: a phone on Safari 26.0 or 26.1 is no longer promised. It would still work, but its sheet close and month-jump settle would wait on the long timer.
- Removed: `'onscrollend' in window` branches (`bottom-sheet.ts`, `timetable-grid.ts` and `timetable-grid.spec.ts`), keeping the longer of each pair of timers as the safety net for a scroll that never ends (a scroll that moves nothing sends no `scrollend`; a sheet can be removed mid-scroll); `typeof IntersectionObserver / ResizeObserver` guards, with an inert `IntersectionObserver` stub added to `test/setup.ts` beside the `ResizeObserver` one, because jsdom has neither.
- Kept, because they are engine differences and not versions: `@supports (timeline-trigger ...)` and `(animation-timeline: ...)` fallbacks, the `initial-snap` keyframe stand-in for `scroll-initial-target` (the bottom-sheet spec records why), `requestIdleCallback`'s `setTimeout` fallback (no stable Safari supports it, see Sources), and `-webkit-` spellings that are still the recommended form.
- Build: `target` and `lib` move from ES2022 to ES2024, and the `tsconfig.json` comment that cites the old Vite floor is rewritten to match. This is what the latest browsers run and makes `toSorted()` type-check. Alternative: `esnext` (rejected: a moving target makes a bundle diff meaningless).
- The scanner scenario "Staff iPhone" has no automated test and cannot be run by hand (the owner has no iPhone); it is exempted as the archived changes `ticket-wallet-and-checkin` and `rename-reception-to-scanner` exempted it:

  @spec-manual components/infrastructure/organizer/web/route/scanner "Staff iPhone" -- not verified on an iPhone (none available); the requirement only narrows to the latest release; scanning was checked on prod with Android Chrome on 2026-10-10, and the scanner app runs in WebKit in CI

The tickets scenarios are annotated in `e2e/functional/virtual-ticket.spec.ts` and keep passing.

**6. App-code mirrors.** `welcome-route.ts` listens for `animationend` of the `notif-exit` animation on the notification element in place of `setTimeout(NOTIF_EXIT_MS)`. It does not read `getAnimations()` right after `demoExiting = true`: Aurelia applies `exiting.bind="demoExiting"` a task later, so the list is empty until then and an immediate `Promise.allSettled([])` would skip the exit (the same reason as decision 4). The listener is registered before the flag is set, and a deadline of twice the animation's duration moves the demo on if the event never comes, so the demo cannot stall; the reduced-motion path is unchanged (there is no animation, so it advances at once). `ambient-glow.ts` observes its canvas with `ResizeObserver` in place of the `window` `resize` listener; the observer's first callback happens after first layout, which may make the existing 0×0 and back-forward-cache re-measure unnecessary, to be confirmed before it is removed. The open change `replace-handrolled-with-platform` holds the glow "to the contract, do not change it" and its task 3.4 tests that `detaching()` removes both listeners. This change touches only the resize half, so if that test has been written first it is updated to assert teardown by outcome (nothing left listening or observing, as that change's own task 2.8 asks of its tests), and if this change lands first that task is written that way. `[...x].sort()` copies become `toSorted()`.

**7. A durable guard.** The frontend's `AGENTS.md` (Component Stories & Testing) names the helpers and the rule: a story waits on `scrollend`, `transitionsEnded`, `waitFor` with a stated bound, or a Playwright web-first assertion; it does not count frames or `pause` to wait for something to finish. Alternative: a lint rule (not pursued: Biome has no rule for this, and a custom one would cost more than the three-line guidance).

## Risks / Trade-offs

- [The story's reach rule drifts from the component's] → one exported constant used by both; if they differ, the story fails (a wait for growth that never comes ends at its bound with the awaited condition in the message) rather than passing weakly.
- [`scrollend` is awaited for a scroll that does not move] → the helper's deadline and message; stories only issue scrolls that move (the loop runs while `scrollTop > 0`).
- [Removing the short timer leaves a scroll that never ends unhandled] → the long timer stays, so the bottom sheet still closes if `scrollend` never comes.
- [The gain is partial] → locally the story drops from 3.8 s to 2.5 s (8.7 s to 6.5 s under load). On CI's observed 22 s the same ratio gives about 14 s, which doubles the margin to 30 s but is an estimate until a CI run measures it. The remaining time is render and mount before `play`; if the nightly still shows a story above half the limit, that is a separate measurement and is not hidden by raising the limit.
- [`target`/`lib` bump changes the bundle] → compare the production build before and after; any change other than dropped syntax lowering is investigated before merging.

## Migration Plan

One frontend pull request, or two if reviewers prefer the two stories (the part that closes #1166) split from the rest. No data, proto or infrastructure steps. Verification is in tasks.md: the changed stories under heavy CPU load locally, and the next nightly `CI` run on `main` after merge. Rollback is reverting the pull request.

## Open Questions

- **A mismatch between the bottom-sheet spec and its code**, found while reading, not caused by this change. The spec says `hidePopover()` is called "only after the `IntersectionObserver` reports the sheet body has left the viewport" and that "no `scrollend` fallback SHALL be required". The code also closes through `scrollToClosed`, where `scrollend` or a timer calls `finalizeClose()` and then `hidePopover()`, and does so directly under reduced motion. **Decided: the spec is made to describe the code**, in a separate spec-only change, and the code keeps both paths. The IO path closes only after a human gesture (`userInteracted`, the guard added for the WebKit self-closing defect, issue #540), so a tap outside, Escape and a programmatic close cannot run through it; removing the second path would stop those from closing, or bring the defect back, or hide the sheet without its slide-out. Waiting for the slide to land with `scrollend` is the current cross-browser approach, because `scrollsnapchange` is Chromium-only. The safety-net timer that this change keeps is described in the spec change's design as a deadline for a `scrollend` that never comes, not as a way to guess that a scroll has settled. Whether the sheet should be rebuilt on a popover with CSS exit transitions stays with `replace-handrolled-with-platform` (section 7, a spike).
- **`document.startViewTransition` guards** (`screen-transition.ts`, `list-transition.ts`, `home-area-selector.ts`, with their specs) can go once Firefox's support is confirmed against the specs' engine list. Left alone here.

## Sources

Claims about browsers and APIs above rest on these. Support tables change; read the current page before relying on a version.

- `scrollend`: [Chrome for Developers, Scrollend](https://developer.chrome.com/blog/scrollend-a-new-javascript-event) (fires after `scrollTo()` completes, not when it moves nothing); [MDN, Element scrollend](https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollend_event) (Baseline 2025); [WebKit, Safari 26.2](https://webkit.org/blog/17640/webkit-features-for-safari-26-2/) (Safari support).
- `scrollsnapchange` is Chromium only: [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/scrollsnapchange_event), [caniuse](https://caniuse.com/wf-scroll-snap-events).
- Popover and dialog exit animation, and the `getAnimations()` wait as the fallback: [Chrome for Developers, Animate Elements To and From Top Layer](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/animate-to-from-top-layer); [web.dev, Baseline layered UI patterns](https://web.dev/articles/baseline-in-action-dialog-popover). The sources disagree on whether `allow-discrete` is Baseline (web.dev says since 2024-08, MDN says not).
- `requestIdleCallback` has no stable Safari support: [caniuse](https://caniuse.com/requestidlecallback) and its MDN-derived [Window API page](https://caniuse.com/mdn-api_window_requestidlecallback) (the two disagree on whether 13.1 and later had it behind a flag).
- Vitest: `vi.waitFor` (timeout 1000 ms, interval 50 ms) and `expect.poll`, in the [Vitest 4.1.12 documentation](https://github.com/vitest-dev/vitest/blob/v4.1.12/docs/api/vi.md). Storybook's `waitFor` is Testing Library's, wrapped by [`storybook/test`](https://github.com/storybookjs/storybook/blob/next/code/core/src/test/testing-library.ts).
- CI's WebKit version: `revision` and `browserVersion` 27.2 for `webkit` in the frontend's `node_modules/playwright-core/browsers.json` (Playwright 1.64.1).
- Measurements (the loop times, the 28 steps, the `scrollend` count, the fade at about 200 ms under load) were taken on 2026-11-30 on a copy of frontend `main` at e47a1bd, in a disposable worktree.
