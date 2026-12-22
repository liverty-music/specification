## Context

See proposal.md "Why". This design is based on frontend `main` at `95f45e5d` (read on 2026-12-14; re-checked at `cf6acbae`, which adds the home-area prompt and changes none of the lines cited below), the Material 3 snapshot of 2026-11-19 (the `m3-design` skill), and the explore pages the owner annotated over five rounds (`~/.cache/fan-web-ui-explore/index.html` and `motion-samples.html`). The samples there are the reference for the motion of the bubbles' bleed-in, the image fade and the prompt card.

What the code does today, where it matters for the design:

- `src/styles/bottom-banner.css` fixes both banners at `inset-block-end: calc(var(--bottom-nav-height) + env(safe-area-inset-bottom))`. `src/routes/my-artists/my-artists-route.css` `.edit-action-bar` uses the same offset, so the two overlap. `app-shell.css` pads `au-viewport` by `--bottom-banner-height`, and `global.css` keeps a `:root:has(...)` rule per floating element for the snack bar's offset.
- `src/components/concert-sheet/concert-sheet-hero.ts` decodes, drops stale loads with a generation counter and hides on failure; `src/components/concert-cover/concert-cover.ts` only sets `loaded` on `load`; `src/routes/tickets/ticket-stage/ticket-stage.html` has neither fade nor skeleton. The fade (`.image-arrive` in `src/styles/utilities.css`) uses standard-decelerate over 250 ms.
- `src/components/bottom-nav-bar/bottom-nav-tab/bottom-nav-tab.css` puts `.state-layer` on the whole tab cell; the 56 × 32 `.nav-indicator` is a sibling.
- `src/components/page-header/page-header.css`: 12 px block padding + 48 px bell + 1 px border = 73 px.
- `src/components/artist-bubbles/bubble-physics.ts` `addBubbles` creates bodies with `isSpawning: false, spawnProgress: 1`; a comment says ghost and cached bubbles must paint at once.
- `src/components/timetable-grid/date-group.css`: `timeline-trigger: --row view() entry 60% exit 40% / cover`; the fallback in `lane-grid.css` uses `entry calc(60% + var(--_lag))`.
- `global.css` (lines 137-150) gives the old and new View Transition snapshots of `bottom-nav`, `page-header` and `action-menu-toggle` `animation: none; opacity: 0`, but leaves `::view-transition-group(bottom-nav)` animating. Any difference in the bar's box between the two snapshots therefore animates as a move, which matches the reported shift. Why the box differs only on the way into the Timetable is not known yet; task 4.5 reproduces it first.

## Goals / Non-Goals

**Goals:**

- One mechanism per concern, so a fix lands in one place: one bottom dock, one image-arrival mechanism, one View Transition service, one reduced-motion source, one enter/exit pattern, one card, list row, state layer, page error, scrim and onboarding pointer.
- Every motion value comes from the Material 3 tokens in `shared/styles/m3-sys.css`.
- No fixed element at the bottom of the screen except the navigation bar, the action menu, snack bars and controls docked through the dock.

**Non-Goals:**

- The concert sheet's container transform, the bell, the tab bounce, the Hype glow and the empty-screen copy: change `add-playful-motion-to-fan-web`.
- A light theme.
- Changing brand surfaces that have no Material 3 counterpart (bubbles, celebration, virtual ticket) beyond the bubbles' entrance.

## Decisions

### D1. The prompt card replaces both fixed banners

The guest sign-up banner and the install banner become one `prompt-card` component placed by each route as the first item of its scrolling list, chosen by a `IPromptCardService` singleton from the fan's state (guest, offered installing, closed and not yet re-armed). web.dev "Patterns for promoting PWA installation" (https://web.dev/articles/promote-install, sections "Best practices", "In-feed", "After conversion"; no date on the page) recommends in-feed placement, dismissal that is remembered, and asking again after a conversion. The re-arm trigger is the fan's next follow or hype change, both of which the follow store already reports. The dismissal is stored through `src/adapter/storage/` (not `localStorage` directly), per AGENTS.md.

Alternative considered: keep the banners and stack them with the Done bar in the dock. Rejected by the owner (explore round 2: 「他でも固定バナーは使ってないのなら削除して」), and it keeps a non-dismissible surface on every tab.

### D2. Install offers in four more places, one install path

`IPwaInstallService` keeps its role (prompt capture, installed detection) and gains one method, `startInstall(placement)`, which every place calls: it opens the browser prompt or the 開演準備 guide and reports `pwa.install.answered` with the placement. Its `shouldShowInstallBanner` becomes `isOfferedInstalling`. The action menu item is contributed by the shell for the four tab pages, next to the Settings item that is already contributed there. The push offer's place on iOS reads `isOfferedInstalling` to choose 「ホーム画面に追加」 over 「設定」.

### D3. The 開演準備 guide is moved into this change

The explore page placed the game-like guide in the second change. It moves here because this change replaces the install banner's guide sheet anyway: building the old guide into the new capability and rewriting it in the next change would write the same screen twice, and the second change could not modify a capability that only exists after this change is archived. The guide is a `bottom-sheet` with three light elements whose state is a step index; the flare uses the shared spatial spring and the tap sound and haptic go through the existing sound and haptic services, which already respect the fan's settings. The first standalone launch is detected with `display-mode: standalone` plus a device flag through `src/adapter/storage/`.

### D4. A bottom dock in the shell, filled through `portal`

The shell grid gains a `dock` row between `au-viewport` and the navigation bar. A route renders a docked control (the Done bar) into it with Aurelia's `portal` template controller, the same way the page header slot already works (`src/services/page-header-slot.ts`). Because the dock is a grid row, the route area ends above it without any offset arithmetic.

A control that floats over the bottom of the screen without being docked, Discovery's swap tile, stays in the route's band beside the orb (route/discovery "Swap tile switches between the Artists view and the Concerts view"). So the snack bar's clearance comes from one `floating-control` custom attribute, carried by the dock and by the swap tile: a singleton observes every element that carries it (`ResizeObserver` plus layout changes) and publishes the distance from the window's bottom edge to the highest top edge among them as `--bottom-floating-clearance`, which the snack bar reads. This deletes `--bottom-banner-height`, the per-element `:has()` rules in `global.css` that compute `--bottom-floating-clearance` today (one for the swap tile, one for the Done bar), and the offset arithmetic in `guide-line.css` (whose fallback misses the safe area today) and `discovery-search-results.css` (which may add the safe area twice; checked in task 2.2).

Alternative considered: no dock, with the Done bar fixed and reporting through `floating-control` like the swap tile. The route area would then need offset arithmetic to end above it; as a grid row it ends there by layout.

Found while implementing (tasks 2.1 and 2.2): My Artists has a swap tile of its own, added after this design's base commit, so it carries `floating-control` as well. A `ResizeObserver` does not report a control that only moves (the route area shrinking around it), so the service observes each control's ancestors too. The Discovery search results did add the bottom safe area twice.

### D5. One image-arrival custom attribute

`image-arrive` (custom attribute on `<img>`) owns the whole lifecycle from `concert-sheet-hero.ts`: wait for `decode()`, drop a stale load with a generation counter, set `data-state` to `loading`, `loaded` or `failed`, and dispatch `image-failed` so the host can remove its box. The fade is CSS keyed off `data-state`, with a new token pair `--md-sys-motion-spring-effects-slow` / `-duration` (300 ms, `cubic-bezier(0.34, 0.88, 0.34, 1)`, m3.material.io styles/motion/overview "Web: Convert springs to curves"), added to `shared/styles/m3-sys.css` beside the default and fast effects springs, whose duration drops to 100 ms under reduced motion as theirs does. Material 3's skeleton guidance ("Once content is loaded, it quickly fades in on top of the skeleton loader", styles/motion/transitions, Skeleton loaders) is unchanged; only the curve moves from a transition easing to the effects spring, which Material 3 Expressive uses for a component's opacity. A custom attribute fits because it adds work only to the `<img>` elements that carry it (AGENTS.md "Inline styles" rules out attributes that only copy a value; this one runs behaviour).

### D6. Navigation tab state layer inside the pill

The `.state-layer` moves from the tab cell to the `.nav-indicator` box, which is now rendered on every tab (transparent fill when unselected) so the layer has a pill to live in. Hover rules sit under `@media (hover: hover)`. Source: m3.material.io components/navigation-bar, States and Cursor sections; `md.comp.nav-bar.item.active.hovered.state-layer.opacity` = 0.08.

### D7. Page header at 64 px

Block padding goes from `--space-xs` (12 px) to 8 px and the bottom border becomes an inset 1 px line in `outline-variant`, so 8 + 48 + 8 = 64. Source: `md.comp.app-bar.small.container.height` = 64 dp.

### D8. Bubbles bleed in, drawn from cached sprites

The bleed-in is drawn on the existing canvas: each body gets `spawnProgress` driven by elapsed real time (as the name fade already is), and the glow is a pre-rendered blurred sprite per hue drawn with `globalAlpha` and scale. Nothing calls `filter: blur()` per frame: the explore sample stuttered until the blur was baked once (91 frames in 1.5 s, worst frame 33 ms, measured in Chrome on 2026-12-14). Cached-field re-entry keeps `spawnProgress: 1`. The 300 ms name rule in route/discovery comes from `speed-up-discovery-bubble-reveal` (a performance fix, not a design guideline) and is kept as is.

### D9. Timetable deal-in at 40%

`entry 60%` becomes `entry 40%` in `date-group.css`, and the fallback's entry range ends at `calc(40% + var(--_lag))` instead of `calc(60% + var(--_lag))` (`lane-grid.css`). The owner chose 40% over 20% to keep the change small and judge it on a device (explore round 1).

### D10. Shared mechanisms for the other copies

The audit of 2026-12-14 found these copies; each moves to one home. File and line references are from `main` at `95f45e5d` and are re-checked when the task starts.

| Kind | Copies found | One home |
|---|---|---|
| Bottom offsets | banners, snack bar, Done bar, swap tile clearance, `guide-line.css:53` fallback, `discovery-search-results.css:28` (the action menu already derives its centre from `--bottom-nav-height`, and the month jump is sticky inside the list) | the dock and `floating-control` (D4) |
| Cards | 7 screens with their own card, radii differ from the shared one | `.card` block, ui-primitives "One card style" |
| List rows | 3 screens with their own row | the shared list item (ui-primitives "One list item") |
| State layers | hand-made overlays, a press scale on some controls | `shared/styles/state-layer.css` |
| Page errors | about 13 hand-written error blocks | one page-error composition with the state placeholder |
| Scrims | 45%, 60%, 70%, 74% | one scrim token, valued from Material 3 (below) |
| Onboarding pointers | 3 mechanisms | guide-moment's pointer |
| Motion values | M2 curves at `global.css:177,182`; a hand-made spring in `discovery-swap-tile.css:6-7` (620 ms); `ease-out` in the confirm dialog; 3 spin and 6+ fade keyframes; literal 100 ms under reduced motion | `m3-sys.css` tokens and one keyframe file |
| Colours | ~15 literal translucent white borders; literal brand colours; an old purple; 5 hand-written brand gradient lines; 3 blur strengths | `outline-variant`, brand tokens, one gradient and one blur token |
| View Transitions | 4 starters | `IViewTransitionService` (from `src/util/list-transition.ts`) |
| Reduced motion in TS | 5 direct `matchMedia` calls | `IAnimationPreference` (`src/services/animation-preference.ts`), `@observable` |
| Exit waits | 4 ways of waiting for an exit | `detaching()` returning the animation's `finished` (AGENTS.md, Aurelia "Animation" guide) |
| Page frames | 24 px and 16 px gutters; near-copies of new-lottery-entry and new-resale-entry; 3 legal layouts (licenses not centred); different sheet action rows | one page composition, one entry-form component, one legal layout, one sheet action row |

The scrim value is taken from `md.sys.color.scrim` with the opacity Material 3 gives for modal surfaces at the time of the task (looked up with the `m3-design` skill), and the 4 current strengths are replaced by it.

Found while implementing the last three rows of the table (task 2.4):

- The reduced-motion grep covers application code. Stories under `src/` still ask the media query, because they assert the presentation that matches the project they run in (frontend `AGENTS.md`, "Component Stories & Testing"). `IAnimationPreference` also holds `reducedMotion` as observable state, so the bubble field and the orb now follow a change of the setting while they are on screen.
- Only the celebration and the coach mark are removed by their screen, so only they return their exit from `detaching()`. The guide line, the home area prompt and the Welcome notification stay in the page, so they wait on the same `animationsFinished` helper where they are.
- Removing the celebration on the tap means the screen's own `showCelebration` is false while it still fades. The Timetable also checks `isCelebrationOpen` before it celebrates, or a reload during the fade would celebrate twice.

Found while implementing the motion row (task 2.5):

- The shared keyframes are in `shared/styles/keyframes.css`, imported by the fan app and the organizer console: `fade-in` (0 to 1), `fade-from-clear` (ends at the element's own opacity), `fade-out`, `fade-slide-up` and `spin`. The admin console keeps its own `spin`, because its stylesheet imports nothing from the other apps on purpose.
- The literal timings that remain outside `m3-sys.css` are the choreography of one surface each, which no token names: the browser handoff gate, the confetti burst, the action menu's stagger and equalizer, the onboarding spark, the ticket's entrance, the admission stamp, the Welcome notification, the loop periods, and the circular progress (Material 3's own indeterminate timings). They are not copies of a token, so they stay where they are used.
- Colour and opacity changes that used `ease-out` take the effects spring, and the swap tile's turn takes the slow spatial spring, so the tile's turn lasts 650 ms (was 620 ms).

Found while implementing the shared card, row, state layer and scrim rows (task 2.6):

- The cards with a frame of their own were on the Concert page, Licenses, the Tier view, Tickets, the lottery entry's payment terms, the order's refund banner and Settings' guest hero. The shared card gains the filled variant; the outlined variant of the fan app sits on `surface` (`--md-sys-color-outlined-card`), and the organizer console keeps its own fill.
- The rows that did not use the list item's layout (`.list-row`) were on Passkeys, Tickets, the language selector and Discovery's search results, whose leading avatar is 40 px. A concert page's performer (a name in the title style with its follow button) is not a list row and stays. The focus ring drawn inside a row was written three times; it is one rule now.
- The scrim token (32%, m3.material.io styles/elevation) applies to modal surfaces: sheets, dialogs and the action menu. The coach mark takes it too (task 2.7, delta spec coach-mark): its tip is now drawn as the guide line, on its own surface, so it needs no darker dim. The celebration keeps its own darker scrim, since its spec requires that no text behind it can be read and it is one of the brand surfaces.
- A list none of whose rows has an icon (the language choices, the seats on the Tickets page) keeps no leading place. "One list item" said a row without an icon keeps it so that labels line up, which has nothing to line up with there, so the requirement now says so (delta spec, scenario "A list with no icons").
- Rows that move onto the list item take its height, padding and text styles, so for those screens the layout record also differs in size and position, beyond the radius and colour task 2.6 names.
- The shared card also brings its 16 px padding (Material 3), which three cards did not have: a licence entry (12 px before), the order's refund banner and Settings' guest hero (24 px). The layout record shows those shifts and the 1 px border the Concert page's card gained.
- The halo of the hype dots stays its own rule: a radio button's state layer is a 40 px circle around the dot (`md.comp.radio-button.state-layer.size`), not the target's box, which is what `.state-layer` covers. It already takes the shared opacities.

Found while implementing the page errors, pointers and literal values (task 2.7):

- The page errors were thirteen blocks in eleven routes. `inline-error` became `page-error`, on the shared state placeholder, with an optional title and the screen's one action.
- The three pointers were the coach mark, the guide moment and the concert sheet's inline hint; the Welcome notification demo's pulsing 「タップ」 line was a fourth. The guide moment's drawing is the one kept: its glow on the target (the coach mark's cut-out and the demo's notification card) and its line's surface, one `.guide-bubble` block (guide line, coach mark tip, sheet hint). The coach mark's behaviour is unchanged.
- The hand-written brand gradients (the action menu toggle, the install banner's step numbers and top edge, the line over the navigation bar) are one `--gradient-brand`, magenta to blue; the navigation line loses its lime end. Translucent tints over a surface (avatar, concert cover) stay.
- Translucent white borders are `outline-variant`, the ticket colour swatches `outline`. Delta specs: timetable-grid (card, lane separator, separator blur) and my-artists (WATCH dot).
- Backdrop blurs of 4, 6 and 12 px are one `--blur-backdrop` (8 px). The indigo and violet literals of the former brand colour take the brand tokens. The confetti palette and the virtual ticket's presets are artwork and keep their colours.

Found while implementing the page frames (task 2.8):

- Pages had two gutters, 24 px (`--space-m`) and 16 px (`--space-s`). Every page now takes `.page`: a 16 px side gutter and a column centred at the page measure (36 rem). The 16 px is the common compact-window margin of Material 3; the snapshot of m3.material.io in the `m3-design` skill names no explicit compact margin value, so this is the guideline's usual figure rather than a quoted measurement. Pages of long text (the licences, terms, privacy policy and commercial-transactions notice) take `data-measure="reading"`, 70 characters; the licences page is now centred like the others.
- Lottery and resale entries had near-copies of the count and the personal-details steps. `entry-form` draws both and tells the page, by `entry-continue` and `entry-back`, where the fan goes; the two pages share `entry-page.css`.
- The action row of a sheet is one `.sheet-actions` composition: stacked, full width, 8 px apart, the main action first. The namesake cancel and the date range apply buttons were right-aligned and are now full width.
- The layout record (16 functional specs, `main` against the branch) differs by the 16 px gutter and what follows from it. Two differences were checked with numbers at 390 px: the consent page is 23 px shorter (686 to 663 px of scroll height) because its text has 16 px more width and wraps less, and the licences page's 140,000 px shift came from the record itself, not the page: the `main` build was made in a worktree that shares `node_modules`, so `npm ls --omit=dev` listed 1,324 packages for it and 96 for the branch (746 and 95 licence cards). The licences card is at x 16 and 358 px wide, and its header 159 px high, in both builds.

Found while implementing the offers (tasks 3.1 to 3.4, frontend#1305):

- The card's label uses `--color-brand-primary` (5.14:1 on the dark surface), not the `primary` role the delta spec names: `--md-sys-color-primary` measures 4.06:1 there and fails 4.5:1.
- The Timetable's empty states shared the grid's cell with the list and covered the card (a tap on the card's action hit `<state-placeholder>`). They are now projected into the grid's list under the card (`au-slot name="empty"`), and the card is not passed to the grid while the page shows its error.
- A guest with no follow sees My Artists' empty state and no card: the list the card opens does not exist. The Tier view shows no card either; the spec names the list view only (owner agreed 2026-12-16).
- The install card steps aside while the post-signup sheet is open (it has its own install step), as the launch celebration does.
- 「追加したよ」 replaces 「次へ」 in the same spot, so it is disabled until the browser reports the last light's `transitionend`; a double tap on 「次へ」 at step 2 would otherwise confirm an install.
- Stories of the guide crashed the test browser ("Browser connection was closed", 60 to 100 % locally) when 「次へ」 was clicked twice while the lights were still changing; waiting with `transitionsEnded(document.body)` between clicks gave 0 of 6. The stories wait that way and none closes the sheet by a tap after a flare (a unit test covers closing). On CI the flake is a Chromium abort: `out_of_range ... "map::at: key not found"`, `Received signal 6` in `chrome-headless-shell` 1259 (run 49704186902), not in a story.
- The 71 screenshot stories that failed locally at 80 % size came from a stale `node_modules` (Vitest 4.1.12, Playwright 1.64.1 against pins of 5.1.2 and 1.66.0: Vitest 4 scales the tester iframe). `make lint` now fails on a stale install (frontend#1306).
- `e2e/functional/bottom-banners.spec.ts` tested the banner's attention cue only; with the banner gone it was deleted instead of rewritten. `pwa-install-prompt.spec.ts` is rewritten for the card and the guide.

- Flows (tasks 3.5 and 3.6, frontend#1307, 2026-12-16): the guest flow and the signed-in install flow ran at 390 px on Chromium (`bun run e2e:flows`, 2 passed; the screenshots show the card as the first item under the header, the action menu item directly before Settings, the Settings row first in its section, and nothing fixed above the navigation bar). The iPhone flow (`stage-setup-flow.spec.ts`, `webkit-shell`) could not run on the implementing machine (WSL lacks WebKit's system libraries); it was rehearsed on Chromium with an iPhone user agent and without `PushManager`, and runs on real WebKit in CI. The shown and closed events are asserted by the `Closing` story, the no-repeat on scroll by a story that scrolls with `scrollEnded`.

- Section 4 (tasks 4.1 to 4.5, frontend#1308, merged af40201a, 2026-12-16):
  - 4.1 to 4.3 are done and covered by stories: the pill's state layer (`StateLayerInPill`, `StateLayerOnHover`), the 64 px header (`Default` asserts the box; the `page-header-default` baseline was regenerated in the pinned container) and the 40% deal-in start (`DealInStartsAtFortyPercent`; it fails with 60% and passes with 40%). The `click-card` e2e spec scrolled a row to 55% to stay under the 60% trigger and failed on CI; it scrolls to 35% now.
  - 4.4: the code and its unit tests are in (`bubble-entrance.ts`: scattered start within 650 ms, glow lead 160 ms, fade 700 ms, rise 10 px, scale from 0.82; reduced motion fades in 100 ms; the glow is a sprite baked per colour and size). Review found two defects, both fixed with a test that fails without the fix: ghosts that arrive while the physics engine loads skipped the entrance, and a tap could pick a bubble that was still invisible. **The "Frame budget holds" measurement is still open.** On 2026-12-16 the machine (Windows Chrome 157 over CDP, Intel D3D11, 412 x 1200 at DPR 2, 4x CPU, 50 artists, on AC power, no other heavy process) was 2 to 4 times slower than the 2026-12-08 reference of the change `widen-discovery-bubble-field` (main idle p50 16.7 ms, p95 33.3 ms) for most of the day, and swung 2x between passes. Back to back (three interleaved passes of two runs, same Chrome session), idle median / p95 frame interval in ms: `3f1f2f0f` (#1222) 58.5 / 92.4, 50.1 / 108.4, 58.4 / 108.5; `eb043456` (before this change) 91.8 / 133.6, 75.1 / 125.5, 66.9 / 125.2; `f72e5838` (after #1293) 83.5 / 141.8, 91.9 / 158.5, 83.5 / 141.7; within each pass the order was `3f1f2f0f` < `eb043456` <= `f72e5838`, and main `5b98a633` sat with `f72e5838` (75 to 92 / 134 to 150). In one pass where the machine was in its good state all three builds sat on the reference: `3f1f2f0f` 16.7/33.3, main 16.8/33.5, the branch 16.7/33.4. The 2.2 s entrance window is dominated by the app's boot at 4x (p95 5 to 6 s on main as well), so it cannot judge the 34 ms bound until the machine is in its good state; the numbers are recorded as a degraded-state run, not as a pass.
  - Cause of most of the slowdown against #1222: `0c192096` (idle equalizer sway, 2026-12-09, not this change) moved three SVG `<rect>` bars by `transform`. Transforms on SVG shapes are not composited in Chromium, so each frame of the sway laid the page out again: idle layout passes per second 0 at `3f1f2f0f`, 16 to 82 (150 to 210 ms of every 4x second) at `eb043456`, `f72e5838` and main, 0 on the branch after the fix. The bars are three HTML boxes now (`e978435d`). `idle-glyph-no-layout.spec.ts` counts CDP layout passes over 3 s: before the fix `26 swaying, 0 still` (fails), after it passes.
  - Same class, found by checking every endless `animation` of `src` and `shared` by its animated properties: the guide glow `guide-pulse` (box-shadow, on the Discovery field) went away with the guide rework of #1295; `tutorial-bar` (`block-size`, from #1295) lays the tutorial card out on every frame and now moves by `scale` (`fcf96def`; the `Appearing` story asserts `scale` alone and fails before); the arrowhead of the browser handoff pointer (`handoff-head`, a `<path>` inside an `<svg>`) is its own `<svg>` now (`idle-animations-composited.spec.ts` fails before with `handoff-hit (a shape inside an <svg>)`). Left as they are, each with its reason: `brand-sweep` (welcome wordmark) and `ready-turn` (onboarding ready link) animate a custom property and `skeleton-shimmer` a background position, all paint-only on screens without a frame budget or while something loads; `circular-progress-arc` and `handoff-spark` animate a stroke of one drawing, paint-only on a spinner and on the handoff screen.
  - 4.5: the navigation bar's shift does not reproduce. `nav-bar-steady-on-tab-change.spec.ts` samples the top edge of the `bottom-nav` View Transition group's snapshot on every frame of a tab change into the Timetable from My Artists, Discovery and Tickets, with and without the install offer, at 412 x 915 (touch, DPR 2.625). It passes at `eb043456` (before this change), at `f72e5838` and on the branch, so the test is a guard and no failing run can be quoted. It does not reproduce either in Windows Chrome 157 over CDP with the real GPU (Intel D3D11, 412 x 1200 at DPR 2, guest, the same sampler on the branch): from My Artists, Discovery, Tickets and Settings into the Timetable by tapping the bottom-nav tab, 3 runs each, every frame of the snapshot sat at the resting top (1136 px). No commit of this change can be named as the fix: #1291 changed the celebration overlay's lifecycle on the Timetable, not the navigation bar, its `view-transition-name` or the route's scroll container; #1305 removed the install banner, whose appearance moved the route area, and is the likeliest cause of a shift that can no longer be seen. The owner's Android check (5.2) decides. Closed: the owner checked it on the preview and approved v1.201.0 on 2026-12-18, so the guard test stays and nothing else is changed.
  - The first production release that no longer sends `pwa.install.banner_shown` is v1.200.0, a normal release pinned on 2026-12-17T23:29Z (cloud-provisioning `a5be98dc`); the catalogue's removal row dates it from that pin.
  - Layout record (`main` against the branch, partial: both runs were cut at the 25 minute limit under load): the differences are the header's 73 to 64 px (every route under the header moves by 9 px, or by 4 to 7 px where the 64 px minimum replaces a shorter header) and animation frames (swap sparkles, the licences list opening).
  - The Storybook job aborted once on #1308 (and on #1296 and #1297) with a Chromium browser-process abort, `out_of_range was thrown in -fno-exceptions mode with message "map::at: key not found"`, `chrome-headless-shell` 1259, `Received signal 6`, while the `storybook` project ran `page-help.stories.ts`; the next run of the same code passed. It does not reproduce when the file runs alone in the pinned container (6 runs). It is investigated on its own.

### D11. Analytics

The rule (config `proposal`/`design`) asks for the event that measures each changed fan action.

| Event | Properties | Emitted by | Measures |
|---|---|---|---|
| `prompt_card.shown` (new) | `kind` (`sign_up`, `install`), `screen` (`timetable`, `my_artists`) | frontend | how often each card is seen |
| `prompt_card.dismissed` (new) | `kind`, `screen` | frontend | how often it is closed |
| `pwa.install.answered` (changed) | adds `placement` (`prompt_card`, `settings`, `action_menu`, `push_offer`, `post_signup`, `checkout`) | frontend | which place leads to an install |
| `pwa.installed` | unchanged | frontend | installs |
| `pwa.install.banner_shown` | retired (no banner), after the release | — | replaced by `prompt_card.shown` |
| `auth.started` | unchanged; the card keeps the sources `timetable_prompt` and `my_artists_prompt` | frontend | sign-ups from the card |

The catalogue entries merge in the specification repository before the frontend code that sends them (task 1.1). The new events are listed as `dormant` until the release, so the weekly drift check does not report them as never received; task 6.1 marks them `active`. The retired event's row leaves the table only after the frontend release that stops naming it (task 6.1): frontend CI fails on every PR while an event constant is missing from the table (`scripts/check-event-catalog.ts`), and the catalogue says to remove the constant first.

### D12. Preview and approval

- **Preview: yes.** The change reworks the install flow (PWA install, first launch from the home screen, the iOS guide) and moves sign-up's main entry, which CI can hardly verify and which a real phone's browser shows best (workspace CLAUDE.md "Preview before production"). The frontend release goes to `https://preview.liverty-music.app` first; the owner checks it on an Android phone (the owner has no iPhone) and approves promotion.
- **Approval before archive: yes**, because the change alters the UI. An approval given on the preview counts.

### D13. The Timetable tab below 100%

Decision (owner, 2026-12-16, after the preview check of v1.196.0): during onboarding, while the Discovery progress is below 100%, the Timetable tab keeps the fan on Discovery and a snack bar says the percentage. A deep link still opens the timetable, with an empty state that says what will appear there.

Why: below ready the timetable is empty, and a guest was first asked for a home area in front of it, which reads as a bug. The owner compared this with "open it and show the empty state" and with showing a sample timetable. The soft gate dates from 2026-06-09 (D3), whose reason was to remove the step order; it did not consider what a below-ready timetable shows.

- The condition is the progress (`timetableReadiness(...) < 1`), not "no follows": one or two follows without a found concert also give an empty timetable.
- `TimetableReadinessService` owns the progress and the concert lookups; Discovery and the navigation bar read it. The lookups are kept in memory only, so the bar makes the missing ones before it decides.
- The snack bar states the percentage the progress shows. A count of artists left ("N more") would depend on whether the next artists have concerts, and could disagree with the progress.
- No route guard: the hold is the tab's, so links and notifications behave as before.

### D14. The prompt card above the hype header, compact, and a closer arc

Decision (owner, after the preview check of v1.198.0): on My Artists the card sits above the hype header; the card takes less height on every screen it appears on; the action menu's items sit closer together on a more curved arc.

- My Artists has one scroll container holding the card and the table. The header is `position: sticky` and needs `z-index: 1`: the rows hold positioned elements later in the tree, `order` does not reorder positioned boxes, and a `thead` cannot follow its `tbody`. A card outside the scroll container was rejected: it would never scroll away (prompt-card "The card SHALL scroll with the list").
- The compact card puts the close control beside the label and title and the action beside the description. With the Japanese line height it goes from 188px to 121px tall at 360px to 412px wide, and from 215px to 171px at 320px. M3 Cards gives 16dp left and right padding; the card keeps it.
- Arc: one circular arc for every length, computed in `thumb-arc.ts` from the item count and the screen's width (a CSS `path()` takes no viewport-relative length). Items are 54px apart (8px more before the first, to clear the FAB's focus ring). The bend is the largest that keeps the last item within `min(150px, half the screen - 40px)` to the side, up to 56 degrees: past that the labels stacked above the top items run into each other. Six items at 390px: the last one goes from 101px side and 322px up to 150px and 275px. A first fix with a fixed second ellipse for five and six items (130 × 320px) was rejected: it left the owner's menu on almost the same curve.
- Labels turn with the arc (owner, after the preview check of v1.199.0): switching a label from beside its icon to diagonally above it at 35 degrees made a visible jump. The item now carries the arc's angle (`--turn`) and CSS places the label with `sin()` and `cos()`: its near end goes round the icon at that angle and the label grows upward from it.

### Verification (2026-12-18)

- The checkout completion screen kept its own install offer, which did nothing without a deferred browser prompt. It stays, because route/checkout requires it, and uses the one install path (D2) with the placement `checkout`.
- The coach-mark delta is dropped: the shipped app draws the tutorial screen, and `share-tier-list-and-live-lineup` removes the coach-mark requirements.
- The delta no longer changes the content fade ("Content that loads shows a skeleton and fades in"): only images take the 300 ms effects spring (D5).

- "Frame budget holds" is not met by v1.201.0 (task 4.4, measured 2026-12-18: Windows Chrome 157 over CDP, Intel D3D11, 412 x 1200 at DPR 2, 4x CPU, 50 artists, `scripts/measure-discovery-frames.ts`): entrance p95 has a median of 50.1 ms over 5 runs (100.2, 50.1, 50.1, 50, 50.1) against a bound of 34 ms, with the idle control at p50 16.7 ms and p95 16.8 ms. The build before the bleed-in (2c09d2fa) misses too (66.6 and 50.0 ms), so the start-up cost causes it and the bleed-in does not. Decision (owner, 2026-12-18): keep the bound and make the start-up faster in this change, under task 4.4.
- Frame reference setup moves to a real phone (owner, 2026-12-19, task 4.4): the owner's own Android phone running Chrome, connected for remote debugging, with no CPU throttling. Why: desktop Chrome 159's 4x CPU throttling is not reproducible here (idle p50 200 ms at 4x against 16.7 ms unthrottled), and Chrome for Testing 157, where the 50.1 ms above came from, is blocked by Windows application control, so the desktop setup cannot be run again. The bound stays: entrance p95 at most 34 ms, median of 5 runs. The term is shared with "Idle field of 50 bubbles" and "Tap on a bubble in a field of 50" (requirement "Physics-Based Bubble Animation", modified in the discovery delta), so the frontend session also measures those two on the phone and reports them. The 50.1 ms above was measured on the old setup and is not comparable. Outcome (2026-12-20): the owner checked v1.205.0 on a Pixel 11 (Android 17, SDK 37, Chrome 159.0.8154.112, 120 Hz display, battery saver off) by eye and said it is done ("実機確認は完了した"). No frame numbers exist: the first run of `scripts/measure-discovery-frames.ts --device` timed out because the phone's screen had gone to the screensaver and Chrome was in the background, and the phone then dropped off USB. So the entrance p95 bound of 34 ms is not measured, and neither are the idle and tap bounds on the phone; the owner's visual check is the only evidence, and the scenario "Frame budget holds" is closed on it by the owner's decision, not by a measurement.
- @spec-manual components/infrastructure/fan/web/route/discovery "Frame budget holds" -- the owner watched a cold Discovery entrance on a Pixel 11 (Android 17, Chrome 159, 120 Hz) running v1.205.0 and approved it by eye on 2026-12-20; no frame numbers were recorded, so the 34 ms bound is unmeasured
- @spec-manual components/infrastructure/fan/web/route/discovery "Idle field of 50 bubbles" -- not measured on the phone; the last numbers are from the old desktop setup on 2026-12-18 (idle p50 16.7 ms, p95 16.8 ms), and the owner saw nothing wrong by eye on the Pixel 11 on 2026-12-20
- @spec-manual components/infrastructure/fan/web/route/discovery "Tap on a bubble in a field of 50" -- not measured on the phone; the owner saw nothing wrong by eye on the Pixel 11 on 2026-12-20, and the old desktop setup's tap bounds held on 2026-12-18
- Owner decisions after the release (2026-12-20): the follow-quota card keeps no state colour on its border ("外したままでいい"); its state stays on the ring, per "One card style", which supersedes the border of the cap-follows-with-fan-plans mockup. The narrowing of the image-arrival requirement to the concert sheet's hero, the Concert page's cover and the Tickets image (the virtual ticket's cover excluded) was shown to the owner, who did not object.

## Risks / Trade-offs

- [The install funnel's numbers break at the switch] → `pwa.install.answered` gains `placement` and the old banner event stops on the same release; the catalogue notes the date (task 6.1).
- [Fewer sign-ups once the prompt can be closed] → the card comes back after the next follow or hype change; `prompt_card.dismissed` against `auth.started` shows the effect.
- [The iOS guide cannot be verified on a real iPhone by the owner] → Playwright WebKit with an iPhone profile covers the guide's flow and the push-offer action; the standalone first launch is covered by a unit test of the detection and a story of the celebration.
- [Bubble entrance costs frames on slow phones] → sprites are baked once per hue; the entrance is measured against the existing frame bounds on the frame reference setup, now the owner's Android phone (task 4.4).
- [`share-tier-list-and-live-lineup` modifies requirements this change also modifies or removes: app-shell (install dialog), bottom-nav-bar "Conditional Navigation Display", snack-bar, route/discovery "Following artists on Discovery", route/my-artists "Hype header legend stays above the scrolling list", complete-onboarding "Onboarding is one latched state" and sign-up-or-sign-in "A sign-in from any screen resolves the account with Create"] → this change archives first; the second archive merges its blocks into the living spec this change leaves, so neither edit is lost.
- [Breaking a layout while moving the shared mechanisms] → each refactor task records the layout before and after (`bun run compare-layout`, AGENTS.md "Layout record").

## Migration Plan

1. specification: catalogue entries (task 1.1), merged to `main`.
2. frontend: one PR per task group of section 2, each merged after CI and review; then a pre-release to the preview hostname.
3. The owner checks the preview on Android and approves; the release is promoted.
4. specification: `prompt_card.shown` and `prompt_card.dismissed` become `active` and `pwa.install.banner_shown` moves to the removed events (task 6.1).
5. Rollback: revert the frontend release (image tag pin); no data migration is involved. The dismissal flag and first-launch flag are new device keys that the old code ignores.

## Open Questions

None.
