## Context

See proposal.md for the symptom. Measured on a Pixel 11 in a Chrome tab (the address bar is at the bottom), 2026-12-21, through USB debugging:

| State | `scrollHeight` / `clientHeight` of the document | Scroll range |
|---|---|---|
| At rest | 716 / 716 | 0 |
| During a screen change (View Transition) | 857 / 716 | 141 px |
| After the change | 716 / 716 | 0 |

During the change `::view-transition` is `position: absolute` and 857.5 px tall, the snapshot containing block, which includes the address bar area. It extends the document's scrollable overflow. `html, body { overflow: hidden }` stops the fan from scrolling the document but not a script, so `scrollIntoView` in `TimetableGrid`'s `scrollAnchor` setter scrolled the document by up to 115 px, and the navigation bar's top moved from 652 to 537 px for 50 to 100 ms. Re-entering the Timetable with a saved place triggers it (11 of 12 re-entries); the first entry does not.

An installed app has no address bar, so the snapshot area equals the viewport and no range appears. Desktop Chromium and DevTools emulation behave the same. The existing guard `nav-bar-steady-on-tab-change.spec.ts` therefore passes while the bug is live.

Candidates tried on the device that did not remove the range: `overflow: clip` on `html`, `contain: paint` on `html`, `overflow: clip`, `max-block-size` or `position: fixed` on `::view-transition`.

## Goals / Non-Goals

**Goals:**
- Nothing that scrolls the document moves the shell, whatever the browser adds to the document's scroll range.
- The Timetable scrolls only its own container.
- A test on desktop Chromium that fails with the bug.

**Non-Goals:**
- Changing the View Transition animation or the navigation bar's `view-transition-name`.
- Filing a Chromium or CSS Working Group issue about the extra scroll range (the owner may; nothing is posted without being asked).
- Adopting `scrollIntoView({ container: 'nearest' })`: it has limited availability and is not Baseline.

## Decisions

**1. `app-shell` is `position: fixed` with its `100dvh` height kept.** The shell is taken out of the document's scrolling, so no document scroll offset moves it. Measured on the device with `position: fixed; inset: 0; block-size: auto`: 12 re-entries gave 0 rows with a document scroll above 0 (the unfixed baseline gave 22 rows, with the navigation bar at 652 and 537 px). The variant that keeps `block-size: 100dvh` (and sets only `position: fixed; inset-block-start: 0; inset-inline: 0`) was not run on the device; task 1.4 runs it, and task 1.5 (the release) does not start until it passes. Desktop Chromium never shows the extra scroll range, so CI cannot catch a failure of this variant. When no Pixel is connected, the session asks the owner to connect one instead of skipping the check. Keeping `100dvh` leaves the "single height owner at `block-size: 100dvh`" wording of the spec and `bottom-nav-bar`'s container height true.
- Alternative, fix the call site only: leaves every other ancestor-scrolling call (`focus()`, anchor navigation, a future `scrollIntoView`) one overlapping screen change away from the same bug.
- Alternative, `overflow` or `contain` on `html` or the transition pseudo-elements: tried, did not remove the range.
- Why not `interactive-widget`: it is not needed. Chrome for Android defaults to `resizes-visual`, so the layout viewport that a fixed element is placed against does not change when the keyboard opens, the same as for the `100dvh` grid today (Chrome's "viewport resize behavior" article, 2024). No source compares a fixed shell with `overflow: hidden` directly, so task 1.4 checks the keyboard on the device.

**2. `TimetableGrid` scrolls its own container.** The `scrollAnchor` setter and `jumpToMonth` compute the target offset from the group's and the scroller's boxes and call `scrollTo` on the scroller, in place of `scrollIntoView`. `scrollIntoView` is a DOM method of the CSSOM View module, in the Baseline for its options form since 2023-03; it scrolls every scrollable ancestor, which is what this bug needs. The CSS Working Group thread csswg-drafts#9452 notes the same surprise. The Timetable's comment justifying it ("the browser resolves where the group is") is replaced by the reason for the explicit offset.

**3. The regression test creates the extra scroll range itself.** Desktop Chromium has no address bar, so the test adds an absolutely positioned element taller than the viewport to `documentElement` just before the tab switch, which gives the document the scroll range the browser adds on the device. It then runs two cases and samples, every animation frame, the document's `scrollTop`, the top of the bottom navigation bar and the top of the page header: (a) it enters the Timetable with a saved place, which passes with the `scrollTo` change alone, and (b) it scrolls the document directly (`window.scrollTo`) while the range exists, which passes only with the fixed shell. Run it on the base commit (both cases fail), after the `scrollTo` change (case a passes, case b still fails) and after the fixed shell (both pass), and quote the three results in the PR. If the simulated range does not make the old code move the document, the test is not a reproduction and the task is not done.

**4. Release path and approval.** A bug fix releases directly to production (the workspace's "Preview before production": a bug fix or a broken layout always releases directly). No approval before archive: nothing visible is added or reshaped, and the owner's check on the Pixel in a Chrome tab (task 2.1) is the acceptance. This is the reason, not a skipped decision.

## Risks / Trade-offs

- [A fixed shell behaves differently from the `100dvh` grid when the keyboard opens, or in Safari] → task 1.4 on the Pixel with a text field focused; WebKit runs the shell and scroll-lock specs in CI. No iPhone is available, so Safari's address bar behavior is not checked by hand.
- [Overlays placed against the shell change] → `snack-bar`, `error-banner`, `action-menu`, `stage-setup-guide` and `launch-celebration` are already `position: fixed`; task 1.3 runs the stories and e2e of the shell.
- [The explicit scroll offset differs by a pixel from `scrollIntoView`'s result] → the saved anchor stores an offset relative to the group, so the existing Timetable stories (place kept across re-entry and across data landing) are the check.
- [The fix works only where the document has a range] → it does not depend on a range; the fixed shell holds with or without one.

## Findings

**Pixel check of the fixed shell with `block-size: 100dvh` kept (task 1.4, 2026-12-21, Pixel 11, Chrome 159 in a tab, local build of frontend#1345).**

| Check | Result |
|---|---|
| 12 re-entries into the Timetable, every animation frame sampled (about 100 per re-entry) | The document's `scrollTop` was 0 in every frame. The extra scroll range was present (`scrollHeight - clientHeight` = 93 px during the change), so the check exercised the bug. The bar's top stayed at 700.2 px and the page header's top at 0 in all frames. The saved place was restored every time (list `scrollTop` 485). |
| Discovery search field focused with a touch, keyboard open | The shell stayed at top 0 (height 792, the layout viewport once the address bar hid), the field's box was 80 to 128 px with the visual viewport 428 px tall, so the keyboard did not cover it, and the document's `scrollTop` was 0. |

**axe treats the fixed shell as a modal.** After the fixed shell, CI's production build check failed: the `landmark-one-main` entries of `KNOWN_VIOLATIONS` no longer occurred. The screens still have no `<main>`. axe-core's `isModalOpen` counts a fixed or absolute element covering 75% of the viewport as an open modal, and its `page-has-main` check passes for a modal (`passForModal`, axe-core 4.14.1). The entries were removed and a comment in `rendered-screens.spec.ts` records that the rule is blind on the fan screens. Other checks read `isModalOpen` too (`focusable-not-tabbable`, `focusable-modal-open` and `focusable-disabled`); which of their results change on the fan screens was not measured.

**Release (task 1.5, 2026-12-21).** frontend#1345 merged as 3e932d06 and released as v1.206.3 (`gh release create`, straight to production). The release workflow's `post-deploy-smoke` succeeded; `fan-web-app` runs `fan-web:v1.206.3` (`kubectl rollout status`: successfully rolled out; two pods running; Caddy logs show a clean start). Before the merge, CI had no inline review comments and both Gemini runs reported none.

**Decision 5 (added 2026-12-21 at the owner's request): every fan route gets one main landmark, and two checks that do not use axe say so.**

Premise measured on the code of main (3e932d06): 14 of the 30 fan routes have a `<main>`; 16 do not (`checkout`, `concert`, the four `legal/*` routes, `lottery-entries`, `new-lottery-entry`, `new-resale-entry`, `notifications`, `order`, `resale-entries`, `tickets`, `timetable`, `timetable-pick`, `welcome`). The live `app-shell` spec already has each route page render its own `<main>` (the `<page-shell>` and "Pages excluded from page-shell" scenarios), so the route owns the landmark. Making the shell own it (a `<main>` around `<au-viewport>`) would nest the 14 existing ones, so it was not chosen.

- Fix: where a route template has a single root element, that element becomes `<main>` (`checkout`, `concert`, `commercial-transactions`, `licenses`, `timetable-pick`, and `legal-document`, which `terms` and `privacy` render); where the template is a `<template ...>` host or has several top-level nodes, the host gets `role="main"` (`lottery-entries`, `new-lottery-entry`, `new-resale-entry`, `notifications`, `order`, `resale-entries`, `tickets`, `timetable`, `welcome`). `/welcome` and `/legal/*` therefore get a landmark in this change instead of the check failing on them.
- Check 1, a unit test (`test/routes/main-landmark.spec.ts`): it reads every route component named in `app-shell.ts` and its template, and expects exactly one `<main>` or `role="main"` host. It covers all routes in about a second with no mocks, and a new route that forgets the landmark fails at once. Its limit: it reads the text of the template, so a template with `if.bind` branches that each hold a `<main>` would count two; none does.
- Check 2, an assertion in `e2e/prod-build/rendered-screens.spec.ts`: it counts `main, [role=main]` in the rendered DOM of the five fan screens that screen check opens (`/welcome`, `/about`, `/legal/*`), from the production build. It covers the real DOM where axe is blind.
- A Storybook story assertion was not chosen: stories render one component, not a route inside the shell.
- Found while checking (2026-12-21): axe reads a `<header>` inside an element with `role="main"` as a banner inside another landmark (`landmark-banner-is-top-level`), although Chromium's accessibility tree gives it no banner role (measured on a test page). It showed on `/welcome` (the hero) in the production-build check and in the Welcome story. The hero is not the page's banner, so it became a `<div>`. `tickets` and `timetable` also hold `<header>` elements (`ticket-stage`, `page-help`, `concert-sheet`, `timetable-grid`) below a `role="main"` host; no axe check opens those routes in a rendered page, and all route stories pass, so they were left as they are. If a later check opens them, expect the same finding and the same fix.
- The tests that parse the raw `timetable-route.html` into a document read it through `hostContent` (`test/helpers/host-content.ts`), because the content of its `<template role="main">` wrapper is inert in a parsed document.

**Release of task 1.6 (2026-12-21).** frontend#1348 merged as b22cb8a1 and released as v1.206.4 (straight to production). The release workflow's `post-deploy-smoke` succeeded and `fan-web-app` runs `fan-web:v1.206.4` (`kubectl rollout status`: successfully rolled out, two pods running). Gemini reported no findings on any run; CodeQL alerts on an earlier version of the test helper were fixed in 7897ae06 and the check passed. The release also carried what other sessions had merged to main since v1.206.3 (#1346).

**Owner check (task 2.1, 2026-12-21).** On v1.206.4 the owner switched to the Timetable tab on the Pixel and reported that the navigation bar did not move.
