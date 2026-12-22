## Context

See proposal.md "Why" for the problems. The current implementation, read on frontend `main` at `a2e3dadb` (2026-12-21):

- **My Artists route** (`src/routes/my-artists/my-artists-route.{ts,html}`). An `@observable editing` flag drives edit mode. `startEditing()` switches to the list view first, then sets the flag. The Done bar is portalled into the shell's `dockSlot`. The swap tile is hidden while `editing` is set.
- **Tier view** (`src/routes/my-artists/tier-view/`).
  - The cards are buttons with `touch-action: none` at all times. `tier-view.ts` runs the Pointer Events drag (`DRAG_THRESHOLD = 6`) and finds the row under the finger with `elementFromPoint(...).closest('[data-tier-row]')`. There is no auto-scroll. The tier-view element is the scroll container.
  - `tier-level.css` lays a row out as `[level] 6rem [cards] minmax(0,1fr)`, with the cards in 2 columns and `grid-auto-rows: 3.25rem`.
  - Card colours come from `artistTileColors(h)`, which returns `hsl(h 78% 42%)` and `hsl(h+45 78% 28%)`. The template sets them as an inline `css="--_artist-from: …; --_artist-to: …"` string.
- **Artist colour formulas.** Seven separate places compute an artist colour from the hue:
  - `adapter/view/artist-color.ts`: `artistHue`, `artistTileColors`, and `artistColor` (`hsl(h 65% 60%)`, used for the 🔥 dots).
  - `components/timetable-grid/concert-card.css` and `concert-card-spotlight.css`: oklch fills, glows and the beam.
  - `routes/timetable/share/lineup-image.ts`: cards `hsl(h 75% 40%)` to `27%`; poster names `hsl(h 100% 87%)` with a glow of `hsl(h 100% 55%)`.
  - `components/artist-bubbles/sprite-paint.ts` and `absorption-animator.ts`: about 48 `hsl`/`hsla` literals. `sprite-paint.ts` runs in a Worker (`sprite-worker.ts`).
  - The virtual ticket and tear tickets: `oklch(96% 0.03 h)` paper and `oklch(22% 0.04 h)` inks in five stylesheets, plus `virtual-ticket.css:73` and `tear-ticket.css:33`.
- **Other duplicated colours.**
  - The stage colours are tokens in `src/styles/tokens.css` (home `oklch(72% 0.2 55deg)`, near `oklch(75% 0.18 195deg)`, away `oklch(68% 0.25 330deg)`). `tier-image.ts` and `lineup-image.ts` repeat them as hex literals (`#ffb04d`, `#2fe0ea`, `#ff4fd0`).
  - The share images' own palette (`#ff3d9a`, `#ffe14d`, `#12052a`, `#3a0b3f`, …) is repeated across `tier-image.ts`, `lineup-image.ts` and `lib/share/stage-canvas.ts`: 24 hex literals in all.
  - `custom-attributes/dot-color.ts` sets `--_dot-color` from JavaScript, but no template uses it. `artist-hype-table.html` sets the same property inline instead.
- **Contrast, measured during explore on 2026-12-21.**
  - White text on `oklch(75% 0.3 h)`, sampled over hue 0–359: 1.65:1 to 3.85:1.
  - `oklch(15% 0.04 h)` against both ends of the fill: at least 5.10:1 (computed with an sRGB clip).
- **Storybook a11y.** Storybook runs axe on every story and fails on a violation (`.storybook/preview.ts`, `a11y.test: 'error'`).
- **Frontend CLAUDE.md "Inline styles (CUBE CSS)".** A template may set only CSS custom properties from data inline, e.g. `style="--artist-hue: ${event.artistHue}"`. It may not use a custom attribute whose only job is to copy a value into a custom property.

## Goals / Non-Goals

**Goals:**
- Browsing the Tier view never moves a card. Moving works for 100 follows from any scroll position.
- One definition of the artist colours serves CSS, the main-thread canvas and the Worker, and has unit tests.
- White names on artist colours pass the automated contrast check on every hue.

**Non-Goals:**
- Unfollowing from the Tier view: the list view's edit mode keeps that.
- Auto-scroll at the screen's edges during a drag. The rows become drop targets instead (decision 2).
- A light theme, and the orb's own base palette on Discovery (hue 260 and its particles that are not an artist's).
- Changing the timetable's or the virtual ticket's colours. Their values move into the one definition unchanged.

## Decisions

### 1. Edit mode in the Tier view reuses the route's `editing` flag

`startEditing()` stops switching to the list view. Each view reads the same `editing` flag:

- The list view shows its remove controls.
- The Tier view arms the drag and the tap selection and hides the Share button.
- The route hides the swap tile and the action menu, as it does today.

Outside edit mode the card keeps the button role, but the Tier view ignores its pointer events and clicks. The CSS sets `touch-action: pan-y` only under `[data-editing]` (the default `auto` elsewhere; see "Owner's changes after the first preview" in decision 2), so the browser scrolls normally.

A separate flag per view was rejected. The flags would have to be kept exclusive, and nothing differs in their lifecycle: both end on Done, on navigation and on the last unfollow.

### 2. Rows become drop targets while an artist is moved; no auto-scroll

While an artist is moved (`draggingId` or `selectedId` is set), the Tier view sets `data-moving` on itself. The CSS under `[data-moving]` hides every card but the moved one and turns each row into one drop target holding the row's name, so the four rows fit on the screen. The four share the scroll container's height: `block-size: clamp(64px, (var(--_avail) - gaps) / 4, 120px)`, where `--_avail` is the container's height recorded at the start of the move. Measured on production at 320 × 568 on 2026-12-21: page header 64 px, nav bar 64 px, so the route area is 440 px; with a Done bar of about 64 px, about 372 px remain, and a prototype gave each drop target 82 px there and 120 px (the cap) on a 560 px area. The rows keep `data-tier-row`, so the drag's hit test (`closest('[data-tier-row]')`) and the tap handler stay as they are. How a drop target looks follows the published guidance on drop targets:
  - **Every target is marked as soon as the move starts.** Atlassian's drag and drop guidelines: "When an experience highlights all available destinations during a drag, use `color.background.droptarget` for those eligible destinations." NN/g ("Drag–and–Drop: How to Design for Ease of Use") names "a dotted border around the drop zone" as a signifier. Each target here is tinted with its row's stage colour (`--color-stage-*`, a neutral one for 「画像に載せない」) under a dashed border of that colour.
  - **The target under the card changes clearly.** Atlassian gives the receiving target its own hovered token, animated over 350 ms with `cubic-bezier(0.15, 1.0, 0.3, 1.0)`; NN/g cites Trello, whose drop zone "expands, changes colour", with "a subtle preview of where the object will snap". The target under the card fills with its row's colour, enlarges by 3 % and shows a white outline of the card's size where it will land.
  - **The dragged card.** NN/g lists "a drop shadow" to make it appear "above" other items; Atlassian says "Do not rotate the drag preview." The card is enlarged by 8 % with a shadow and is not rotated. Android phones also give a short vibration when a card is lifted (`navigator.vibrate(10)`; NN/g: "a subtle haptic 'bump' can indicate that an object has been grabbed"); other browsers ignore it.
  - **No words in a target.** Neither source asks for a label, and the owner rejected 「ここに落とす」.
  - **Rejected earlier versions.** A separate empty box beside each band (four identical boxes, found repetitive by the owner) and the bare band lit on hover (did not read as a place to drop, the owner said).
The row the artist comes from carries `aria-current` and is dimmed.

- **The moved card leaves the layout.** Today the card follows the finger by `translate` from its own place, which moves when the rows collapse. On the first move past `DRAG_THRESHOLD` the Tier view records the card's rectangle and the scroll position, and the card is drawn `position: fixed` at that rectangle plus the finger's offset, so it stays under the finger while the rows change beneath it. A tap-selected card is rendered inside the band element, as a second copy bound to `selectedId`, outside the collapsing card area, after the row's name, selected and cut with an ellipsis when needed, so the tap path fits the same 64 px line; the original card collapses with the rest. The push caption is hidden during a move.
- **Scroll.** Whenever the rows collapse, by a drag past `DRAG_THRESHOLD` or by a tap selection, the Tier view records the scroll position and the rows container's height, and keeps that height as the container's minimum (`--_rest-height`, a custom property set inline) while the scroll container stops scrolling (`overflow: hidden`) and goes to the top. When the move ends without another row (a drop elsewhere, the same card tapped again, Escape, Done), the Tier view sets the recorded scroll position right after the update that ends the move has rendered: the content never got shorter, so the browser does not clamp it, and nothing waits for the row transitions. The minimum is cleared when the rows change (a move took effect) or at the next move. The scroll container sets `overflow-anchor: none`, because scroll anchoring otherwise moves the restored position while the rows expand. Two alternatives were rejected: waiting for the row transitions to end (`transitionend` fires once per property and not on a cancelled transition, and `getAnimations()` misses the band's transition and a reversed collapse), and restoring in the next frame (clamped to the collapsed height). A prototype on 2026-12-21 (360 × 640, 30 follows) measured each: restored in the next frame, 150 px came back as 0; with scroll anchoring on, it drifted to 569; with the kept height and anchoring off, it came back as 150 for drops after 40, 150 and 400 ms and for a tap selection ended by a tap.
- **Motion.** The rows animate their own boxes with CSS transitions that every supported browser runs: each row's card area sits in a grid whose `grid-template-rows` goes from `1fr` to `0fr` with its block padding going to 0 (track sizes interpolate in Chrome, Firefox and Safari), and the band grows to the drop target's height. Under `prefers-reduced-motion: reduce` the change is instant. `interpolate-size: allow-keywords` was rejected because Safari and Firefox do not support it, which would leave the spec's animated change unmet there. A View Transition was rejected: while it animates, elements captured in it "do not respond to hit-testing (as if they had pointer-events: none)" (CSS View Transitions Level 1, "Rendering"), so a quick drop during the collapse would find no row.

**Owner's changes after the first preview (2026-12-22).**

- **A finger lifts a card after 200 ms (`HOLD_MS`).** With `touch-action: none` on every card, a view of 30 or more artists could not be scrolled by a swipe that began on a card. In edit mode the card now has `touch-action: pan-y`; a finger that rests for 200 ms lifts the card, and from then on a non-passive `touchmove` listener cancels the touch so the view does not scroll under the card. A finger that moves past `DRAG_THRESHOLD` before the 200 ms are over is a swipe: the Tier view lets the browser scroll and lifts nothing. A mouse or a pen still lifts at once. This replaces the earlier rule "no long press", which the first preview showed to be wrong for a long list.
- **No scroll to the moved artist.** The first version scrolled the moved artist's new row into view after the move took effect. The owner called it a defect: the fan loses their place. The Tier view now always puts the scroll position back to what it was before the move, whether or not an artist moved, once the rows have opened again.
- **A few artists fill the screen.** With three artists the rows ended halfway down and the page below was blank. `.tier-view` is a grid whose second track (the rows) is `minmax(min-content, 1fr)`, and `.tier-rows` gives AWAY, NEARBY and HOME `auto` tracks and 「画像に載せない」 a `min-content` track, so that the three levels each grow by an equal share of the room left over (`align-content` stretches `auto` tracks only) and a row's band stays at its top. `fr` tracks were tried first and rejected: they make every row as tall as the fullest one, which turned a 30-artist NEARBY into three 889 px rows. A row that is taller than its cards reads as a zone for its level, which is what a drop target is. While rows are moved (`data-moving`) the tracks go back to `auto`, because the drop targets have their own heights.
- **The empty row's hint shows only in edit mode.** 「ここにドロップ」 on an empty row outside edit mode suggested a drop where none can happen.

Two alternatives were rejected:

- **The move bar** (four targets docked at the bottom in edit mode). The owner found two places to drop on, the rows and the bar, cluttered; they also stacked a second docked control on the Done bar and needed the guide moment to keep a region outside its lit area.
- **Edge auto-scroll.** It needs a scroll loop each frame, a correction of the dragged card by the scrolled distance, and a fresh hit test each frame, and reaching a far row from 100 follows still takes seconds.

### 3. Rows with a band header and cards that wrap (`display: flex; flex-wrap: wrap`)

- **Row layout.** A row becomes a column: the band (name and push caption on one line, wrapping on a narrow screen), then the cards.
- **Card size.** Cards are `inline-size: max-content; max-inline-size: 100%`, with `text-overflow: ellipsis`, `min-inline-size: 48px` and `min-block-size: 48px` (design-tokens "Every control is at least 48 × 48 px to touch").
- **Order.** Flex wrap keeps the cards in source order. Source order is the list view's order.

Two alternatives were rejected:

- **CSS Grid Lanes (masonry).** caniuse on 2026-12-21: disabled by default in Chrome 140–162 and Chrome Android 159; Safari supports it from 26.4. The spec also places each item in the then-shortest track, which reorders the cards.
- **`grid-auto-flow: dense`.** It also reorders the cards.

Flex wrap is Baseline widely available.

### 4. The tier list image follows the Tier view's layout

`tier-image.ts` keeps its 1080 px canvas.

- **Card size.** A card is the name's `measureText` width plus padding, capped at the row's width; a longer name is cut with 「…」 at 24 px.
- **Placement.** Cards are placed greedily onto lines.
- **Row heights.** A row's height is its line count times the line height. The existing rule ("equal until one holds more than fit") is applied to those heights.
- **Band.** The band replaces the left level column and holds the level name and its caption.

**Finding while implementing (2026-12-21).** Thirty artists in one row at the 24 px minimum can need more height than three rows hold when their names are long (for example 30 names of 14 Japanese characters: about 1045 px against 864 px). The implementation tries the largest names first, and when even 24 px does not fit it narrows the widest card to a half, a third or a quarter of the row and cuts longer names with 「…」, so the image never grows past its canvas. The spec says only that a name too wide for its row is cut; this extra cap applies only to that overflow.

This replaces decision 8 of the archived `share-tier-list-and-live-lineup` ("match `references/samples.html` exactly") for the tier list image only. The owner chose the layout in this change's explore session (2026-12-21). The live lineup images keep their samples' layout and change only colour.

### 5. One definition of the artist colours: a TypeScript table that generates the stylesheet

**The table.** A new module `src/adapter/view/artist-colors.ts` holds one table that maps each use to its lightness, chroma, hue offset and alpha. It replaces `artistTileColors` and `artistColor`, and `artistHue` moves into it. It exports three things:

- `artistHue(name)`.
- `artistColor(use, hue)`, which returns an `oklch()` string. Canvas painters call it on the main thread, and the Worker calls it through `sprite-paint.ts`.
- `artistPaletteCss()`, which returns the stylesheet text. For each use, the text declares `--artist-<use>: oklch(L C calc(var(--artist-hue) + offset) / alpha)`.

**The generated stylesheet.** `artistPaletteCss()`'s output is committed as `src/styles/artist-palette.css` and loaded in `@layer tokens`. A script, `bun scripts/generate-artist-palette.ts`, writes the file. A unit test fails when the file differs from the function's output. The declarations sit under a selector that matches any element setting `--artist-hue` inline (an `[style*="--artist-hue"]` selector, or a class the templates add next to it; the implementer picks one that stylelint's CUBE rules accept). The custom properties are computed on that element, because a `var()` inside a custom property resolves where it is declared.

**Templates and stylesheets.** Templates keep passing only `--artist-hue` inline, as the timetable, the tickets and the tear tickets already do. The Tier view and the list view switch to that form, which removes the `css="--_artist-from: …"` strings. Component stylesheets read `var(--artist-card-fill-from)` and the other uses, and no longer hold a formula of their own.

**Uses and starting values.**

| use | value | today |
|---|---|---|
| `card-fill-from` / `card-fill-to` | `oklch(75% 0.3 h)` / `h+40` | timetable unmatched card, unchanged |
| `lit-fill-from` / `lit-fill-to` | `oklch(62% 0.3 h)` / `h+40` | matched card, unchanged |
| `lit-white`, `lit-bright`, `lit-mid`, `lit-dim`, `lit-glow` and the beam stops | as in `concert-card-spotlight.css` | unchanged |
| `accent` | `oklch(75% 0.3 h)` | 🔥 dots and burst, were `hsl(h 65% 60%)` |
| `halo` | `oklch(15% 0.04 h)` | new |
| `poster-name`, `poster-glow` | the lineup poster's name and glow, moved to oklch with today's lightness (about 87% and 55%) | were `hsl(h 100% 87%)` and `hsl(h 100% 55%)` |
| `bubble-core`, `bubble-mid`, `bubble-edge`, `bubble-glow` | radial stops at the card fill's lightness and chroma, tuned on screenshots | were `hsla(h 60% 75%)`… |
| `ticket-paper`, `ticket-ink`, `ticket-ink-muted`, `ticket-rule`, `ticket-cover`, `ticket-shadow` | as in the ticket stylesheets | unchanged |

**Tests.** The module is a pure function, so a node unit test can check:

- The halo colour against both card-fill ends, and against both lit-fill ends, is at least 4.5:1 for every hue from 0 to 359. The test computes contrast after clipping to sRGB, the way Chrome draws an out-of-gamut `oklch()`.
- The generated CSS equals the committed file.
- `artistHue` keeps its current outputs.

**Alternatives rejected.**

- **The formulas in CSS only.** The Worker has no DOM and cannot read CSS, so the bubbles would keep a second copy.
- **CSS `@function`.** It cannot reach the canvas or the Worker either. caniuse on 2026-12-21: Chrome 139+ and Safari 27.3; Firefox does not support it, so it is not Baseline.
- **Typed `attr()`.** caniuse lists no iOS Safari support.
- **An Aurelia custom attribute that sets the custom properties.** Frontend CLAUDE.md "Inline styles" forbids it, because it adds a controller per element. This corrects the explore session's first suggestion.
- **Every use passed inline, computed when the data is built.** That needs about 20 custom properties per card and colour fields on every entity that shows an artist, where one hue suffices.
- **DTCG design tokens with Style Dictionary.** Tokens are fixed values, while these colours are computed from a hue at runtime. Style Dictionary's own documentation states that support for DTCG 2025.10 is still in progress for v5.

**Canvas and `oklch()`.** On 2026-12-21, HeadlessChrome 158 accepted `oklch()` in `fillStyle` on a main-thread canvas and on an OffscreenCanvas in a Worker. It read back as `oklch(0.75 0.3 210)` and drew pixel `[0,214,255]`. Safari is not verified. Task 2.4 checks it in CI's WebKit project, and the frontend supports only the latest Safari (frontend CLAUDE.md "Supported browsers").

**Finding while implementing (2026-12-21).** Two places keep a hue formula outside `artist-colors.ts` on purpose. The virtual ticket's PixiJS backdrop (`ticket-art.ts`) uses `hsl()` because Pixi's colour parser (colord) does not read `oklch()`. Discovery's orb keeps its fixed base palette, as the Non-Goals say.

**Finding while implementing (2026-12-21).** Per-block stylesheets with different `@scope` roots lose to each other by scope proximity before specificity or order. The drop-target rules of a move therefore use the same scope root as the row's own rules (`tier-view[data-moving] .tier-row-body`), and the row's state (`data-over`, `data-source`) is set on that element too.

### 6. The halo: two tight shadows and one soft shadow

**CSS.**

```
text-shadow:
  0 0 0.08em var(--artist-halo),
  0 0 0.08em var(--artist-halo),
  0 0 0.4em oklch(from var(--artist-halo) l c h / 60%);
```

The owner chose this look from samples on 2026-12-21, over the 1.5 px outline, a single shadow and a soft shadow alone. On a matched card, the existing glow in the artist's colour is laid outside these layers. The halo replaces `drop-shadow(0 2px 4px …30%)` on the artist name and the 70% white location label.

**Why it passes axe.** axe-core 4.14.1, the version in frontend's lockfile, handles `text-shadow` in `node_modules/axe-core/axe.js`:

- A shadow with a blur of 0.1em or more is ignored (`shadowOutlineEmMax: .1`).
- A shadow with a blur under 0.1em counts with alpha `0.185 / (blur/fontSize + 0.4)`, which is about 0.38 at 0.08em.
- Several shadows are composited over the background.
- The contrast is the maximum of text against background, text against shadow, and shadow against background.

So the two 0.08em shadows carry the contrast, and the 0.4em shadow is ignored by the check and only shapes the look. A rough sRGB estimate gives 4.5:1 for one tight shadow on the lightest hue and about 9:1 for two. The real check is task 2.3's Storybook story over sampled hues.

**WCAG.** Understanding SC 1.4.3, Note 5: "A narrow border around the letter would be used as the letter"; a wide one "acts as a halo and would be considered background". Either way, the dark ring next to the letter carries the contrast.

**Finding while implementing (2026-12-21).** The halo colour measures at least 4.5:1 against both ends of the card fill on every hue (5.09:1 at worst). It does not against the lit fill: at hues 238 and 279 it measures 4.05:1, and even black would reach only 4.3:1, because the lit fill (62%) is too light for a dark ring alone. White text alone on the lit fill is no better at the worst hues (neither reaches 4.5:1 at hues 219 and 259; 4.44:1 at best). What reaches 4.5:1 is the composite axe computes: white over the lit fill under the two tight shadows (alpha 0.385 each). `artist-colors.spec.ts` therefore checks the halo colour against the card fill (scenario "Readable on every hue", first half) and white text under that composite for the lit fill. The scenario's first half should read "both ends of the card fill, and white text on both ends of the lit fill under the halo". The Storybook story "Artist name is readable on every hue" (24 hues, matched and unmatched cards, in `storybook` and `storybook-ja`) passes the real axe check.

**Canvas.** The images and the bubbles draw the name three times. The two tight passes use `shadowColor = halo` and `shadowBlur = 0.08 × fontSize × 2`, because canvas `shadowBlur` is twice the standard deviation while CSS blur is the radius. The soft pass uses `0.4 × fontSize × 2` at 60%. A white fill comes last.

### 7. The stage colours and the images' palette each have one source

- **Stage colours.** The main-thread painters (`tier-image.ts`, `lineup-image.ts`, `lib/share/stage-canvas.ts`) read them from the tokens with `getComputedStyle(document.documentElement)` when painting starts. They fail loudly when a token is empty, which removes the hex copies.
- **Image-only colours** (the night sky, the title's yellow, the panel tint). These are not UI tokens. They move into one module, `src/lib/share/share-palette.ts`, as `oklch()` strings, and the three painters import it.

Stage tokens written into the image painters as literals were rejected, because that is the duplication being removed.

### 8. The guide moment opens edit mode (owner to confirm)

Moves now need edit mode. The Tier view's guide moment exists to teach the first move, so it enters edit mode itself ("The Tier view's guide moment"). Its lit area runs from the AWAY row down to the artist's row, one guide anchor (`custom-attributes/guide-target.ts`, "One anchor at a time"); while the rows are drop targets the anchor spans all four collapsed rows (spec: the lit area covers all four), so a drop on any row, below the artist's row too, is a use of the target, never a tap on the dimmed area. The demonstration plays the real sequence: the card lifts, the rows collapse, the card is carried to AWAY. The moment's first move also ends that edit mode, so the Share button appears right after the move. This keeps stories/recommend-liverty-music-to-a-friend unchanged ("moves one artist to AWAY and taps 「この Tier 表を Share」"). Its scenario "Sharing without moving" changes: the Share button is hidden in edit mode, so a fan who does not want to move presses Done, and the button appears.

The alternative is a moment that points at Edit in the action menu. A first-time guest would then need two extra taps before the demonstrated move works.

**The owner confirms this choice with the plan.**

### 9. Help text, and the parallel help rewrite

The My Artists help changes two sentences (page-help delta). The in-flight change `prepare-fan-web-for-public-launch` also modifies "Page-specific Help Content", from an older copy that predates the 「Tier 表をシェア」 section. Whichever change archives second rebases its delta on the main spec at archive time, keeping both changes' My Artists text. Its frontend task 4.8 touches the same locale keys; the second PR resolves the conflict the same way.

### 10. Analytics

No new event, as the proposal says. A Tier view move already sends the backend's `follow.hype_changed` with `set_by: fan`, and a share already sends `tier.shared`. Edit mode does not change what a fan does; it changes what starts a move.

### 11. Reads

Every value shown comes from data the screen already reads: artist names and hype levels from the follow list, and the kept-off set from device storage. No RPC is added, and nothing is carried between screens.

### 12. Shipping: preview first, approval on preview

- **Preview.** Yes. The change reworks a main flow (moving artists in the Tier view) and recolours several screens and both share images. Release `fan-web` to `https://preview.liverty-music.app` and have the owner check it on an Android phone: edit mode, the rows turning into drop targets while dragging and tapping, the layout with 30 or more follows, and the colours and halo on the Timetable, the Tier view, Discovery and both images.
- **Approval before archive.** Needed, because the change alters the UI. The owner's preview approval counts as that approval.

## Risks / Trade-offs

- [The tier list image no longer matches `references/samples.html`] → The owner chose layout C for the Tier view and asked that the image follow it. The plan page shows the new image before approval.
- [Out-of-gamut `oklch(75% 0.3 h)` is clipped differently by another engine] → The contrast test clips the way Chrome draws. The WebKit check (task 2.4) compares the drawn pixels with the Chromium ones within a tolerance.
- [The halo makes small Japanese names heavier] → Task 2.3's story renders 14 px Japanese names. The owner checks them on the preview.
- [Discovery's bubbles change their look] → Only their colours move to the card fill's lightness and chroma; the radial shape, rim and glow stay. The owner checks Discovery on the preview.
- [The two changes collide on the help spec] → Decision 9.

## Migration Plan

Frontend only. Release order: merge the frontend PRs, cut a `fan-web` pre-release, the owner approves on the preview, then promote. Rollback: promote the previous `fan-web` release. No data or storage changes: the kept-off set keeps its storage format.
