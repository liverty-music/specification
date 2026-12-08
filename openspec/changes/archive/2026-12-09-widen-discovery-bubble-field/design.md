## Context

See proposal.md (Why). The code as of frontend `main` 9cc7b1f5:

- The display count is `displayCapacityFor(width)` in `src/services/bubble-invariants.ts` (30 below 390 px, else 50). It is computed three times from `window.innerWidth`: by `DiscoveryPrefetchTask` at start-up (`prefetchInitial(viewportWidth)`), by the route's `loading()` (`bubbleStore.enterRoute(window.innerWidth)`), and by the canvas in `sizeCanvas()` (`displayLimit`). Only the `ListSimilar` limit uses the store's copy (`floor(displayCapacity / seeds)`); `ListTop` and the top-up always ask for 50. The canvas renders `artists.slice(0, displayLimit)`, so on a narrow screen the field already holds more members than it shows.
- The orb radius comes from `getStageParams(followCount, canvasWidth)` in `stage-effects.ts`: two curves split at 390 px (24 to 56, and 60 to 90). `OrbRenderer.computeOrbY()` anchors the orb's bottom 12 px above the floor below 390 px and fixes its centre 80 px above the floor otherwise. The floor is `--orb-floor` (= `--discovery-floor`, the FAB notch radius plus `--space-2xs`, about 40 px).
- `BubblePhysics` places its bottom wall `130` px above the floor at init, and `updateOrbZone(r)` moves it to `2r + 20` above the floor on every stage change (on wide canvases only after the first follow).
- `render()` draws ground glow and light rays, then the bubbles, then tap effects and absorption, then the orb body and orbitals on top.
- The progress row is `<onboarding-progress>` in `discovery-route.html`, a grid row between the search bar and the bubble area. The page header is rendered by `app-shell.html` (`<page-header>` with the notification bell in its slot), not by the route.
- The swap tile sits at `calc(50% + var(--orb-max-r) + var(--space-s))`, with `--orb-max-r` 90 px, or 56 px in a container narrower than 390 px.
- The FAB's centre is on the navigation bar's top edge (the notch is a circle at `50% 0` in `bottom-nav-bar.css`), so the FAB rises `--fab-size / 2` (28 px) into the route area.

## Goals / Non-Goals

**Goals:**
- One measurement of the bubble field, made by the canvas, drives the display count, the orb's largest radius, the floor and the swap tile's offset.
- The initial load no longer depends on the screen.

**Non-Goals:**
- Bubble radius stays 30 to 45 px; no change to label sizing.
- The 50-member field cap, the 30-bubble top-up and re-entry floor, and the reveal and ghost behavior stay as they are.
- No change to the Concerts view or the search results.

## Decisions

### D1. The canvas measures once and reports the field's size

`artist-bubbles` already waits for a real size (`waitForSize`) and re-lays out on `ResizeObserver`. On each layout it computes, from the canvas size and the orb baseline:

- `maxOrbRadius = max(24, 0.11 * height)` (stage-effects),
- `floorY = height - baseline - 2 * r(3) - 20`, where `r(3)` is the 3-follow radius,
- `displayCount = clamp(floor(0.75 * width * floorY / 4480), 15, 50)`; 4,480 px² is π times the mean of r² for a radius uniform in 30 to 45 px (π × 1,425).

It renders `artists.slice(0, displayCount)` as today, and dispatches one `field-measured` DOM event with `{ displayCount, maxOrbRadius }`. The route handles it: it hands `displayCount` to the field owner (`bubbleStore.setDisplayCount`, which replaces `enterRoute(viewportWidth)` and backs `shownArtistCount` for the reveal report) and writes `maxOrbRadius` as the `--orb-max-r` custom property on the layout (an inline custom property from data, which the frontend's inline-style rule allows). `displayCapacityFor`, `NARROW_DISPLAY_*` and the `viewportWidth` parameters of `prefetchInitial` and `DiscoveryPrefetchTask` are removed.

Alternative: estimate the field's height before layout from `window.innerHeight` minus the header, search bar and navigation bar tokens, so the store could size its fetch. Rejected: a second formula that must track the layout, and unnecessary once the fetch no longer depends on the count (D2).

Refined at implementation: the floor also never drops into a band the page keeps clear at the field's bottom edge, read from the registered `--bubble-floor-clearance`. Discovery sets it only while the swap tile is shown (a signed-in fan), to `--discovery-floor + --swap-tile-size + --space-xs` (118 px): the tile's top plus a step, because a pile of bubbles presses a few px into the floor (Matter.js contact slop; 2.5 px under the tile was measured with no step). Over the 3-follow orb alone the floor lies `36 + 2·r(3)` px above the bottom edge, below that band on fields shorter than about 475 px (99 px at 330 px), so a signed-in fan's bubbles would rest over the tile there. A guest's counts (17 at 375 × 381, 15 at 375 × 330) do not change; a signed-in fan on such a short field sees a bubble or two fewer.

### D2. A fixed fetch pool, interleaved by seed

`fetchSeedSimilar` asks each seed for `floor(MAX_BUBBLES / seeds)` and orders the answers round-robin (the first artist of each seed, then the second of each, ...) both for the progressive reveal and the final field, so the first `displayCount` members draw from every seed. Members beyond `displayCount` stay in the field; when a shown bubble leaves (a follow), the next member enters through the existing reconcile. The field order is display priority: `insertAt` (similar artists of a tap, a restored bubble) puts the new artists first instead of appending them, so they show at once at the tap position; the shown bubbles they push past `displayCount` fade out and stay in the field, and the merge drops members past 50 from the end. After a few taps the end of the shown part holds the earliest-entered bubbles, so the bubbles that leave the screen are still the oldest. Today, below 390 px, appended similar artists land past the 30 shown and only some of them appear; putting them first removes that. Ghosts stay `makeGhostArtists(MAX_BUBBLES)`; the canvas already shows only the first `displayCount` of them.

Alternative: keep sizing `ListSimilar` to the display count. Rejected: it needs the count before layout (see D1) and gives no reserve.

### D3. One orb curve and one baseline

`getStageParams(followCount, fieldHeight)` drops `canvasWidth`: radius `24 + (maxOrbRadius - 24) * min(followCount, 5) / 5`. The other stage parameters do not change. `OrbRenderer.computeOrbY()` becomes `height - baseline - orbRadius` for every width, where `baseline` is read from a registered custom property `--orb-baseline` set by the route to `calc(var(--fab-size) / 2 - 12px)` (the FAB rises 28 px and covers 12 px of the orb). This replaces `--orb-floor` for the canvas; `--discovery-floor` stays for the swap tile and the snack bar placement.

The 0.11 ratio and the 3-follow floor are starting values to check on a Pixel-class phone and a 375 × 667 screen during implementation; if they change, the spec numbers change with them in the same PR.

### D4. Fixed floor, orb behind the bubbles

`BubblePhysics.init()` places the bottom wall at `floorY` (D1). `updateOrbZone()` and its two callers are removed; on resize `keepBubblesInside()` moves bubbles above the new floor as today. `randomSpawnPoint()` spawns across the area above the floor at every width (its 390 px `spawnFraction` goes). In `render()` the orb body and orbitals move before the bubbles (after ground glow and light rays); tap effects and absorption stay after the bubbles. The hit test needs no change: it already ignores the orb.

Refined after the production check (task 4.3): bubbles that come back to a full field rest apart. When an answer pushes a bubble out and a later answer brings it back after its 300 ms fade, it is added anew at a random point above the floor, which in a full field lies inside other bubbles. The engine pushes such a pair apart by moving positions, which it does not count as motion, so the pair can fall asleep while still overlapping, and the engine never separates two sleeping bodies. In prod at 412 × 915 this left pairs overlapping by up to 30 px (three quarters of a radius) after some follows; one wake-up of every bubble brought it to 1 to 3 px. `BubblePhysics.update()` therefore looks every 30 updates (about 0.5 s) for a sleeping bubble that overlaps another by more than a quarter of the smaller radius and wakes both. A pair the engine holds at just over a quarter is woken at each look and does not move (0.00 px over 600 updates in a test run), so the field at rest stays still. A third of the radius, the bound the scenario uses, as the wake threshold left 3 of 8 seeded runs above the bound. A bubble brought back while it still fades is revived in place and did not need this (0.07 to 0.20 of the radius without it).

Refined again after the production check (task 4.4): the field is laid out once, at its final size. On a guest's first Welcome → Discovery the shell added the page header and the navigation bar only at navigation-end, after Discovery had attached, so the canvas measured 412 × 847 and placed 46 bubbles, then was squeezed to 412 × 723 within 0.2 s. `keepBubblesInside()` pushed the bottom rows above the higher floor all at once, and in 4 of 8 prod runs they came to rest pressed into each other, up to 0.69 of a radius. A shell lifecycle hook (`ShellRouteHook`, `loading`) now hands the shell the next route's data after its guards pass and waits one task of Aurelia's queue, in which the shell's `if` bindings add or remove the header and the navigation bar; the router attaches the page after that. A navigation that a guard stops never reaches `loading`, and one that fails after it restores the displayed route's data, so the identity rules of global/page-header hold. The intermediate state is not seen: every navigation runs inside a View Transition that shows the old screen until navigation-end.

### D5. Progress in the page header through a portal

The route keeps owning the progress (its `showProgress`, formerly `showProgressRow`, `readiness` and ready analytics stay), and renders `<onboarding-progress>` with Aurelia's `portal` attribute into a target element the app shell places in the page header's slot before the notification bell. The progress row and its grid row are removed from `discovery-route.html` / `.css`.

Refined at implementation: the shell publishes that element through a small singleton (`IPageHeaderSlot`, set by `ref` on a `display: contents` span in the header), and the route renders the progress only while the element exists, with `portal="target.bind: headerSlot.element"`. A selector target does not work: the page header renders once the route's title is known, which on a cold load is after the route has attached, and a portal that finds no target falls back to `<body>`. The singleton holds only the element, not route state, so the rejected alternative below still stands.

`onboarding-progress` changes from label + bar + number to a ring + 「完成まで」 + number, with `aria-label` 「タイムテーブル完成まで」 on the progressbar. The ring draws the meter's `--_band` gradient (moved to a shared custom property, so the bar's gradient is defined once) through a conic mask; the spark flare and the reduced-motion handling of `onboarding-progress-meter` carry over to the ring. The ready state (`onboarding-ready-link`, 「完成しました！」) keeps its words and icon but takes the header's size: its visible box is no taller than the title line (32 px), and its 48 px touch target extends into the header's padding through a pseudo-element, so the header keeps its height (`page-header.css`: 12 px padding, 8 px below 700 px of height). Today the link sets `min-block-size: var(--md-sys-target-size)` (48 px), which would grow the header to about 72 px.

Alternative: a singleton service that the shell reads to render the progress itself. Rejected: it would move route state (search mode, view) into a service only to cross the shell boundary, which the portal does without new state. If the portal cannot target the shell-owned slot (to be confirmed against the Aurelia 2 `portal` docs at implementation), fall back to this service.

### D6. Swap tile offset

The tile's margin keeps `calc(50% + var(--orb-max-r) + var(--space-s))`; `--orb-max-r` now comes from D1 instead of the two constants, and the 390 px container query that set 56 px goes. The default (before the first `field-measured`) is the 375 × 667 value, so the first paint is close.

### D7. Frame budget setup

The frame budget is measured by hand (frame timings in `frame-timings.ts`, no automated test); the reference viewport becomes 412 × 1,200 px. Without browser chrome the page header (57 px), the search bar with its gap (68 px) and the navigation bar (64 px) leave a 1,011 px field, which holds 56 by D1 and is capped at 50, so the budget stays as strict as before (a field of 910 px or more shows 50).

## Risks / Trade-offs

- [The FAB covers the orb's bottom 12 px, and the absorption aims at the orb's centre] → the centre stays above the FAB at every radius ≥ 24 px; check the comet trail on device.
- [A grown orb hides behind bubbles, so its growth reads less on a full field] → agreed with the owner: the overlap is small with the lower baseline, as the light rays already overlap the field.
- [The display count drops on short screens: a 375 × 667 screen in a browser leaves a field of about 381 px, which shows 17; without browser chrome (495 px) it shows 23] → intended; the field is filled at 75 %, and members wait in the field. The 15 floor applies only below about 340 px of field height.
- [`ListSimilar` asks for up to 10 per seed with 5 seeds instead of 6 below 390 px] → `ListTop` already asks for 50 on every screen; check the backend latency of `ListSimilar` at limit 10 in prod logs before merging.
- [Visual baselines of Discovery and the onboarding flow change] → regenerate with the `visual-baselines` skill in the same PR.

## Manual verification

@spec-manual components/infrastructure/fan/web/route/discovery "Idle field of 50 bubbles" -- measured by hand with `frontend/scripts/measure-discovery-frames.ts --cdp` on the frame reference setup (412 × 1,200 px, Windows Chrome with GPU, 4x CPU), 2026-12-08, frontend PR #1222: median of the 7 rounds taken while the machine was idle (first bubble name within 5 s), median interval 16.7 ms, 95th percentile 33.4 ms; `main` 16.7 ms and 33.3 ms on the same machine. Frame rates depend on the GPU and the machine's load, so no CI test can hold the bound.
@spec-manual components/infrastructure/fan/web/route/discovery "Tap on a bubble in a field of 50" -- measured in the same rounds: longest frame after a tap 134 ms, 5 frames over 50 ms (median); `main` 100 ms and 3.5 frames.
