## Why

The frontend's nightly CI on `main` failed on 2026-11-30 (frontend issue #1166). Two Storybook stories failed, for two different reasons, and both come from the same habit: the test guesses when something has finished instead of waiting for the browser to say so.

- `ScrollingUpFromRestoredDate` (timetable-grid) timed out at 34 s against a 30 s limit. After every 240 px scroll it polls `requestAnimationFrame` until three values stop changing. Run on this machine, the loop is 28 steps and about 1.4 s of a 3.8 s story. On the CI runner the same story takes 22 s when it passes. `WindowGrowsWhileScrolling` sits at 26 to 28 s. Both are within a few seconds of the limit on every run.
- `LinkTarget` (coach-mark) waited for a 200 ms fade with a bare `waitFor`, whose default timeout is one second. The same fade is already waited for with `transitionsEnded` in a sibling story (commit 8e942394). On this machine the fade ends at about 200 ms even under heavy CPU load, so the failure was most likely a main-thread stall longer than one second, which a timer-bounded wait cannot survive and a wait on the animation's own `finished` promise can.

The same habit is spread through the frontend: fixed `pause(n)` calls after a scroll, a hand-copied `transitionEnded` that passes before the animation has started, a CSS duration repeated as a JavaScript constant, and branches for browsers the product does not support. Nothing in the repository says which browsers it supports. There is no `browserslist`, `AGENTS.md` names no version, the specs name no version, and CI's WebKit is already the newest (27.2). The oldest-browser branches are therefore dead weight that nobody tests.

The platform now provides what these workarounds imitate. `scrollend` is Baseline 2025 (Chrome 114, Firefox 109, Safari 26.2). `Animation.finished`, `expect.poll` and `vi.waitFor` are current Vitest and web APIs. Replacing the guesses makes the tests faster and removes their dependence on how busy the runner is.

## What Changes

**Fix the two failing stories (frontend #1166)**

- `ScrollingUpFromRestoredDate` waits for `scrollend`, then waits on the list's own growth only when the top edge is within reach of the window's observer. Measured on a copy of the story: the loop drops from 1417 ms to 502 ms (quiet) and from 3206 ms to 1287 ms (heavily loaded), with the same result (three growths, identical drift values).
- Every coach-mark story that waits for the overlay to go awaits the overlay's animations to finish, then asserts that it is gone.

**Replace the same guesses elsewhere in the tests**

- Stories and Playwright specs that pause, count frames or poll geometry after a scroll or an animation wait on `scrollend`, `transitionsEnded`, `expect.poll` or a web-first assertion instead. Waits that prove something does *not* happen stay.
- The duplicated helpers (a second `transitionEnded`, frame-count waits copied into three e2e files) become one shared helper or disappear.

**Remove branches for browsers the product does not support**

- The product supports the latest release of Chrome, Safari and Firefox on the latest OS, and this is written down in the frontend's `AGENTS.md`, together with the rule that tests wait on platform signals.
- The `'onscrollend' in window` branches and their second timer constants in `bottom-sheet.ts` and `timetable-grid.ts` go, as do the `typeof IntersectionObserver` and `typeof ResizeObserver` guards. The timer that covers a scroll that moves nothing (where no `scrollend` is ever sent) stays, because that is not a browser-version case.
- Engine differences are not version differences and stay: `@supports (timeline-trigger ...)`, the `scroll-initial-target` stand-in, and the `requestIdleCallback` fallback (Safari has none).
- The build `target` and TypeScript `lib` rise to what the supported browsers run, so `toSorted()` is available.

**Replace three small hand-written mirrors in app code**

- The welcome route's `NOTIF_EXIT_MS = 380`, a copy of the CSS duration, becomes a wait on the animation's `finished`.
- `ambient-glow` re-measures on `window` resize, which misses element-only size changes; it observes its canvas with `ResizeObserver`.
- `[...x].sort()` copies become `toSorted()`. A wrong comment in `analytics-service.ts` ("Safari < 16 lacks `requestIdleCallback`") is corrected: Safari has no `requestIdleCallback` at all.

**Not in this change**

- The bottom sheet's hand-written focus trap and `inert` walk are an architecture decision already held by the sibling change `replace-handrolled-with-platform` (section 7), so they are not repeated here.
- The `document.startViewTransition` guards stay until Firefox's support is confirmed. The specs name Firefox as a supported engine.
- A mismatch between the bottom-sheet spec and its code was found while reading (design.md, "Open question") and needs its own decision.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

None. No requirement changes: no scenario states whether `onscrollend` exists, a timer value, a browser version or a build target, and the fixes change how tests wait, not what the app does. The change sets `skip_specs: true`. The scenarios whose tests are rewritten (and which the implementing pull requests cite as `OpenSpec-Spec`) are:

- `components/infrastructure/fan/web/route/timetable`, "Scrolling up from a restored date reaches earlier dates without a jump"
- `components/infrastructure/fan/web/global/coach-mark`, "A tap outside dismisses the coach mark with a fade" and "Nav tab tap through spotlight delegates to href"

## Impact

- **frontend** only: `src/components/timetable-grid/`, `src/components/coach-mark/`, `src/components/bottom-sheet/`, other `*.stories.ts` and `e2e/` files named in tasks.md, `src/routes/welcome/`, `src/custom-attributes/ambient-glow.ts`, `vite.config.ts`, `tsconfig.json`, `AGENTS.md`.
- No proto, backend, cloud-provisioning or production configuration changes. A merge to frontend `main` ships through the usual image build, so the app-code edits reach production; each keeps today's behavior.
- Closes frontend #1166 once the next nightly `CI` run on `main` passes.
