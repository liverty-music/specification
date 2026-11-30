## Context

See proposal.md for why. What the investigation of frontend `main` (e47a1bd) established:

- `ScrollingUpFromRestoredDate` runs 28 steps, not the 400 its loop allows. Each step costs one `scrollBy(-240)` and a `settled()` wait: at least three `requestAnimationFrame` turns until scroll position, scroll height and date count stop changing. That wait is 97% of the loop (1.37 s of 1.42 s locally). The story also spends about 2 s before `play` starts (render and mount), which this change does not touch.
- `scrollend` fired on all 28 `behavior: 'instant'` scrolls in Chromium, once per scroll, including the three where earlier dates were added.
- The window grows through an `IntersectionObserver` rooted at the scroll container with `rootMargin: '50% 0px'` on a top and a bottom marker (`timetable-grid.ts`, `observeEdges`, `onEdgesSeen`). The growth is reported after layout, later than `scrollend`, so `scrollend` alone does not say the list has grown.
- On this machine the coach-mark fade ends at about 200 ms, with 80 busy loops on 8 cores as well. The overlay is already `hidden=true` with its animation running when `LinkTarget` starts waiting.
- No browser floor is recorded anywhere (no `browserslist`; build `target: 'es2022'`; `tsconfig` `lib: ES2022`). CI's WebKit is Playwright's 27.2. The bottom-sheet spec names Firefox as an engine (its scenarios on `scrollsnapchange` and on scroll-driven animations).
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

**5. Supported browsers: the latest release of Chrome, Safari and Firefox, on the latest OS.** It is a project rule, not product behavior, so it goes in the frontend's `AGENTS.md` and not in a spec (store `CLAUDE.md`: CI, deployment and code conventions are outside specs). The evidence that this is already the practice: CI's WebKit is the newest, and nothing tests anything older. Consequences, by reading the code:

- Removed: `'onscrollend' in window` branches (`bottom-sheet.ts`, `timetable-grid.ts` and `timetable-grid.spec.ts`), keeping the longer of each pair of timers as the safety net for a scroll that never ends (a scroll that moves nothing sends no `scrollend`; a sheet can be removed mid-scroll); `typeof IntersectionObserver / ResizeObserver` guards.
- Kept, because they are engine differences and not versions: `@supports (timeline-trigger ...)` and `(animation-timeline: ...)` fallbacks, the `initial-snap` keyframe stand-in for `scroll-initial-target` (the bottom-sheet spec records why), `requestIdleCallback`'s `setTimeout` fallback, and `-webkit-` spellings that are still the recommended form.
- Build: `target` and `lib` move from ES2022 to ES2024. This is what the latest browsers run and makes `toSorted()` type-check. Alternative: `esnext` (rejected: a moving target makes a bundle diff meaningless).

**6. App-code mirrors.** `welcome-route.ts` awaits `Promise.allSettled(notification.getAnimations().map(a => a.finished))` in place of `setTimeout(NOTIF_EXIT_MS)`; the reduced-motion path is unchanged (there is no animation, so it resolves at once). `ambient-glow.ts` observes its canvas with `ResizeObserver` in place of the `window` `resize` listener; the observer's first callback happens after first layout, which may make the existing 0×0 and back-forward-cache re-measure unnecessary, to be confirmed before it is removed. `[...x].sort()` copies become `toSorted()`.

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
