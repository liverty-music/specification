## Context

See proposal.md "Why" for the motivation. The current implementation, read on frontend `main` at `59c7c2ce` (2026-12-27):

- **One table.** `src/adapter/view/artist-colors.ts` holds every artist colour as lightness, chroma, hue offset and alpha. `scripts/generate-artist-palette.ts` writes `src/styles/artist-palette.css` from it. CSS, the main-thread canvas and the bubbles' Worker all read this table, so changing the table changes every screen and image.
- **Bubbles.** `sprite-paint.ts` paints a bubble's body and name once into sprites, in a Worker, and `artist-bubbles.ts` pastes them every frame at the position the physics engine (Matter.js) gives. The engine sleeps a settled body (`enableSleeping: true`), so an idle field is redrawn every frame without moving.
- **Background.** `discovery-starfield` draws twelve still stars whose opacity twinkles, behind every view of the route.
- **Animation setting.** `AnimationPreference` puts the switch's value on the root element as `data-animation`; the action menu's equalizer and the Tickets stage read it.
- **Tests that pin today's values.** `artist-colors.spec.ts` ("returns the values the old formulas gave…") and `month-jump.stories.ts`, which repeats `oklch(62% 0.3 h)` and the beam's colour as literals.

### Why the bubbles stopped

The physics engine was run on 2026-12-28 with the app's settings, 40 bubbles and a 412 × 660 field:

| Mean distance moved per bubble | Before v1.146.0 (no sleeping) | Now |
|---|---|---|
| 10 to 20 s after the start | 5.2 px | 0 px |
| 20 to 30 s | 11.1 px | 0 px |
| 30 to 60 s | 7.3 px | 0 px |
| 60 to 120 s | 1.2 px | 0 px |

The earlier motion was a pile that never quite settled; no force was meant to make the bubbles float. Sleeping cut the idle script time per frame from 4.6–5.9 ms to 1.8–2.0 ms (archived change `smooth-discovery-and-faster-start-up`, design D3).

### Measured effect of the chosen values

The mean over the 39 artists that Discovery showed on 2026-12-27, after clipping to the screen's gamut the way Chrome does:

| | Now | This change |
|---|---|---|
| Card fill, chroma on an sRGB screen | 0.207 | 0.183 (−12%) |
| Card fill, chroma on a Display P3 screen | 0.230 | 0.207 (−10%) |
| Card fill, lightness on an sRGB screen | 0.72 | 0.77 |
| Lit card fill, chroma on an sRGB screen | 0.219 | 0.193 (−12%) |
| Colour difference between card fill and lit card fill (OKLab distance, sRGB) | 0.104 | 0.051 |
| Hues that an sRGB screen cannot show in full (card fill) | 360 of 360 | 356 of 360 |

The change in the artist colours is therefore small. The owner saw these numbers on 2026-12-28, together with an option at chroma 0.15, and kept 0.26.

## Goals / Non-Goals

**Goals:**
- The app draws the colours the owner chose on the tuning page.
- The bubbles look like soft foam and drift, and the Artists view looks like it is under water, within the frame bounds of route/discovery "Physics-Based Bubble Animation".
- The table stays the only place that defines an artist colour, and a test keeps the chroma of the fills, the bubble and the accent at 0.26 or below.

**Non-Goals:**
- Changing a matched card's border, the beam inside it or its glowing name. The owner first decided on 2026-12-28 that the whole light stays; after the preview of v1.213.0 the same day they asked for a softer outer glow and for the laser beam in the card's colours (decision 2).
- Changing how a hue is derived from an artist's name.
- Changing the stage header or the stage colour tokens. The owner decided on 2026-12-28 that the stage header stays as it is.
- Changing the orb's own base palette, its effects, the virtual ticket or a light theme.
- Changing how bubbles fall, collide and settle.

## Decisions

### 1. The table's new values

| Use | Now | New |
|---|---|---|
| `card-fill-from`, `card-fill-to` | `75% 0.3 h`, `75% 0.3 h+40` | `80% 0.26 h`, `74% 0.26 h+40` |
| `lit-fill-from`, `lit-fill-to` | `62% 0.3 h`, `62% 0.3 h+40` | `74% 0.26 h`, `63% 0.247 h+40` |
| `bubble-core` | `88% 0.18 h / 90%` | `94% 0.156 h / 92%` |
| `bubble-mid` | `75% 0.3 h / 80%` | `78% 0.26 h / 85%` |
| `bubble-edge` | `58% 0.26 h+20 / 60%` | `58% 0.229 h+30 / 70%` |
| `bubble-glow` | `80% 0.3 h / 60%` | `80% 0.26 h / 60%` |
| `accent` | `75% 0.3 h` | `75% 0.26 h` |

The card rows are what the first tuning page drew for the owner's settings: chroma 0.260, lightness 80%, a gradient hue difference of 40 degrees. `bubble-core`, `bubble-mid` and `bubble-edge` stop drawing the bubble's body (decision 5) and stay for the burst, the particles and the orb's colour layers; they keep the values of that page. The last two only take the 0.26 limit. Every other use keeps its value.

Rejected: the pattern the owner first picked from five (card fill at chroma 0.125). It cut the measured chroma by 40%, but on the tuning page the owner preferred brighter colours.

### 2. A limit on chroma, checked by a test

The design-tokens spec states that the card fill, the lit card fill, the bubble and the accent have a chroma of 0.26 or less. A unit test reads those uses from the table, so a later edit cannot bring a stronger colour back unnoticed, as v1.206.6 did for the bubbles. The light of a matched card (`lit-bright`, `lit-glow` and the rest, up to 0.4) is outside the limit: it is drawn as thin lines and soft glows, and it marks the concerts the fan can go to.

After the preview of v1.213.0 the owner found the glow around a matched card too strong and the laser beam's colour unlike the card's. Both are changed:

- The glow's layers use `lit-glow` (50%) and `lit-spill` (25%) only, so no layer is opaque. The living spec already asked for 50% or lower; two layers were at 100%.
- The laser beam had its own lightness and chroma written in its stylesheet, much darker than the card, and hue 0 fell back to 180. It now takes `laser-from` and `laser-to` (the two ends of the lit card fill, at 14%, each at its side of the beam's foot) and `laser-edge` (the border's colour at 25%) from the table.

### 3. Shipping: preview first, approval on the preview

- **Preview: yes.** Whether the colours are calm enough and the motion restrained enough is a judgment by eye, which CI cannot make. The owner may look in desktop Chrome with DevTools' device mode; a phone is not needed. A phone's Display P3 screen draws these colours somewhat stronger than an sRGB monitor (the table above).
- **Approval before archive: no.** The owner approves on the preview, before the promotion.

### 4. Analytics

No event. The change adds no screen and no fan action. The event of route/discovery "Discovery frame timings are reported" already carries the median and 95th-percentile frame interval of each visit, so the cost of the motion on fans' devices is visible after the release.

### 5. The bubble's body: five new uses in the table

The body is one radial gradient centred on the bubble, painted out to 1.09 times its radius, with no rim stroke and no off-centre light. The owner chose it on 2026-12-28 from three soft looks, with chroma 0.26 and 70% strength; glossy looks were rejected as cheap.

| Use | Stop | Colour |
|---|---|---|
| `bubble-film-centre` | 0 | `84% 0.221 h / 21%` |
| `bubble-film-inner` | 0.45 | `85% 0.247 h / 31.5%` |
| `bubble-film-body` | 0.76 | `87% 0.26 h / 51.8%` |
| `bubble-film-edge` | 0.86 | `88% 0.247 h+8 / 58.8%` |
| `bubble-film-fade` | 0.94, and 1 at alpha 0 | `90% 0.221 h+12 / 28%` |

A ghost placeholder uses the same stops and alphas in its violet. A sprite's box already reaches 1.6 times the radius, so it holds the wider body.

As built: the ghost's violet is `hsl(260 40% 65%)`, and a ghost keeps the field's ghost opacity of 0.35 over the film, so it is fainter than an artist's bubble.

The swell of a tap (`tap-effects.ts`) and the flight into the orb (`absorption-animator.ts`) paint this same body. At first both still painted the old solid gradient from `bubble-core` to `bubble-edge`, whose hue is 30 degrees off the artist's, so a purple bubble turned into a pink disc; the owner saw it on the preview of v1.213.0 on 2026-12-28. The rupture ring, the light bloom, the droplets and the comet trail stay as "Bubble Burst On Tap" says.

### 6. The drift is added when a bubble is drawn, not by the physics engine

One pure function gives the offset of a bubble from its resting place `(x, y)` and the time `t` in seconds:

- `dx = 6 (0.72 sin(0.55t + 0.006x + 0.004y) + 0.28 sin(0.31t + 0.013y))`
- `dy = 6 (0.70 sin(0.43t + 0.008x − 0.005y) + 0.30 sin(0.7t + 0.011x))`

Bubbles close to each other have nearly the same phase, so they move together like things in one current; two touching bubbles shift against each other by about 5 px at most. The body also stretches and squeezes by up to 1.8%, each bubble in its own phase; the name does not. `t` adds up only while the field runs, so a pause leaves no jump.

- The renderer, `getBubbleAt`, the keyboard selection, the position in `artist-selected` and `need-more-bubbles`, and the start of the burst and of the absorption all use the drawn position, from the same function. A physics body never moves because of the drift.
- The drift runs while `AnimationPreference.enabled` is true, not by `reducedMotion`, so the fan's switch wins over the device setting, as for the equalizer.
- As built: while the drift runs, a body is drawn between device pixels, so that it moves without one-pixel steps.
- As built: the drift never takes a bubble further past an edge of the field than it rests. A bubble against a wall drifts away from it only, so the canvas's edge does not cut its film with a straight line.

Rejected: turning sleeping off again. It brings back the script time above and a jitter nobody designed, which fades after a minute. Also rejected: a small force on every body, which keeps the whole pile awake for the same cost and lets bubbles wander.

### 7. The water is one canvas drawn by a worker

`discovery-water` replaces `discovery-starfield` and its `starfield-twinkle` keyframes: stars do not belong under water. It is one `<canvas>` that a worker (`water-worker.ts`) draws through an `OffscreenCanvas`, at one pixel for each CSS px and 30 frames a second. The main thread only tells the worker the size of the water and whether it moves.

- **Rippling light.** Two seamless 128 px cell patterns, shown at 211 px and 269 px. One masks the other, so light appears only where their lines cross; that makes the ripples change shape. Opacity 36%, fading from the top to 8% at the bottom. Loops: 45 s and 24 s.
- **Light shafts.** Four soft gradients, at most 26% opaque. Each sways between 9.7 and 13.2 degrees, taking 15 to 24 s one way, and brightens or dims in half that time. A shaft is as wide on every screen, and its left edge keeps its share of the width (`shaft-pivot.ts`).
- **Air bubbles.** Sixteen dots of 0.9 to 2.7 px in three layers that rise at 9, 15 and 22 px/s, 48% opaque.

The strengths are the owner's 140% of the tuning page's first values, and the canvas version the owner tuned looks like this. The two patterns weigh about 9 KB each as WebP; they ship as files under `assets/` (`verify:precache` fails on a built file outside it), and `scripts/generate-water-cells.ts` draws them.

Animation off (`data-animation="off"`) stops the frames and leaves the picture. In search mode and on the Concerts view the component is `display: none`, so the worker is told a size of zero and draws nothing: search results are plain text on the background, and at its brightest point the water leaves white text at only 3.1:1. Leaving Discovery ends the worker.

**Why not CSS.** The first build, and the one after it, drew the water as CSS layers that move only `transform` and `opacity`. The compositor runs those without the main thread, but the bubble canvas asks for a frame all the time, and the main thread then carries every layer in each frame. Traces on 2026-12-28 without CPU throttling (5 interleaved rounds, main-thread milliseconds for each idle frame): 4.79 without water, 6.78 with the CSS water, 5.31 with the canvas. In a second session, on a faster state of the same laptop: 3.23 without water, 3.22 with the canvas, 3.18 in production. The start-up work in that session: 1,293 ms in production, 1,322 ms without water, 1,341 ms with the canvas. No single part carried the CSS cost, and pausing its loops did not lower it.

The picture is the one of the CSS version: with Animation off and the bubbles hidden, the two differ by under 1 of 255 on average at 412 × 915 and at 1280 × 900, the most on the rim of a dot.

On a GitHub runner on 2026-12-28, in WebKit without a GPU, the median frame interval over the first 10 s of Discovery (4 alternating rounds) was 49 to 89 ms for `main`, 88 to 99 ms with the canvas water and 65 to 69 ms without water. CI's smoke and phone job, the launcher test included, passed 12 times out of 12 without a retry.

With Animation off the orb's particles still move. The switch's requirement names the equalizer, the Tickets stage, and Discovery's bubbles and water.

### 8. Frame cost is measured in desktop Chrome with 4x CPU throttling

The owner decided on 2026-12-28 to measure with the slowdown of Chrome DevTools instead of the Android phone. The frame reference setup of route/discovery goes back to what it was until 2026-12-20: desktop Chrome with GPU rendering, 412 × 1,200 px, 4x CPU throttling. `scripts/measure-discovery-frames.ts` still measures exactly this. The phone setup never produced a number (archived change `unify-fan-web-ui-with-m3`, design.md), so no measured result is lost.

The bounds stay as they are. v1.201.0 met the idle and tap bounds on this setup on 2026-12-18: idle 16.7 ms median and 16.8 ms 95th percentile.

**The state of the computer decides whether a run counts.** The setup was dropped on 2026-12-19 because its numbers swung. A trial on 2026-12-28 with today's build showed one cause:

| Today's build, idle, 3 runs each | Median interval | 95th percentile | Script per frame |
|---|---|---|---|
| No throttling, first runs | 16.7 ms | 16.8 ms | 1.1 ms |
| 4x throttling, minutes later | 33.4 ms | 66.8 ms | 11.4 ms |

The laptop was on battery at 14% and other work was running (load average 4 to 20). Soon after, a test page held 33.4 ms with no throttling at all: Chrome's Energy Saver reduces the refresh rate on battery (developer.chrome.com, "Memory and Energy Saver mode": it "conserves battery power by reducing the display refresh rate"). These numbers judge nothing. So the script gets two things:

- **A check before the runs.** It stops with a message when the computer runs on battery, or when an unthrottled idle field does not hold a median of 17 ms.
- **A comparison mode.** It takes any number of builds and a number of rounds. In each round it runs every build once, in turn, in the same Chrome, and at the end it prints the medians of each build side by side. The swings of the computer then hit all builds.

**How the result is judged**, over 5 rounds of three builds (today's production build, the new build with the water hidden, the new build), for each bound of the idle, tap and entrance scenarios:

1. The new build holds the bounds: passed.
2. The new build misses a bound that today's build holds: failed.
3. Today's build misses the same bound in the same session: the run cannot tell whether the bound holds, so it is repeated once in a quieter state. If today's build misses again, the release may go on when the new build is no worse: each interval at most 10% longer than today's, and at most one more frame over 50 ms after a tap. This does not satisfy the spec's bound. design.md records it as an exception, with the numbers of all three builds, and the owner sees it with the preview.

If the new build fails, the water gives way first, in this order: the light shafts, then the moving mask of the rippling light (one still pattern that slides). The owner then sees the reduced version on the preview.

The entrance of the first field ("Frame budget holds") uses the same setup. Its last number there was 50.1 ms on 2026-12-18, over its bound of 34 ms, and the start-up work done after it was never measured. It is measured in the same session.

**Measured on 2026-12-28** with Chrome 159.0.8154.113 (Windows, Intel GPU), on mains power. Today's build is v1.212.8; the new build is frontend `0ee9de83`. Medians of 5 rounds:

| Bound | Run 1: today / water hidden / new | Run 2: today / water hidden / new |
|---|---|---|
| Idle median interval (≤17 ms) | 16.7 / 16.7 / 16.7 | 16.7 / 16.7 / 16.7 |
| Idle 95th percentile (≤34 ms) | 33.4 / 33.3 / 33.7 | 16.9 / 16.8 / 33.4 |
| Tap, longest frame (≤200 ms) | 216 / 200 / 150 | 150 / 134 / 184 |
| Tap, frames over 50 ms (≤5) | 5 / 5 / 5 | 4 / 2 / 8 |
| Entrance median interval | 50 / 33.4 / 50 | 16.8 / 16.8 / 33.4 |
| Entrance 95th percentile (≤34 ms) | 383.2 / 367 / 383.7 | 116.7 / 100.1 / 233.5 |

- Idle and tap hold in run 1. In the last two rounds of run 2 every build was slow (load on the computer rose); over its first three rounds the new build's tap median is 5 frames over 50 ms, inside the bound.
- The entrance misses its bound in today's build too, so rule 3 applies. Run 2 is the repeat, and there the new build is more than 10% worse, in its quiet rounds as well (95th percentile 150 ms against 117 ms). The new build does not pass yet.
- The difference is the water at start-up: the longest frame of the entrance window is 150 to 350 ms longer with the water than in today's build, and with the water hidden it is as short as today's or shorter.
- Adding the water only after the entrance was tried and dropped: the water's first paint and its fade then fall inside the 2.2 s entrance window, and the new build measured worse (95th percentile 300 ms and 2,569 ms against 83 ms and 384 ms in the two quiet rounds).

**Each part of the water** was then measured (5 rounds, interleaved, load under 1). The laptop had restarted and was 3 to 4 times slower than in the runs above, for a cause not found: today's build itself took 50 ms per idle frame, and a fixed piece of work in Chrome ran at full speed. So no bound can be judged in this run; only the builds of the run compare with each other.

| Median of 5 rounds | Today | New | No shafts | No rippling light | No air bubbles | No water |
|---|---|---|---|---|---|---|
| Idle median interval (ms) | 50.1 | 83.2 | 66.9 | 66.7 | 66.8 | 50.0 |
| Idle 95th percentile (ms) | 83.4 | 133.4 | 133.4 | 100.2 | 116.8 | 83.5 |
| Frames per second after a tap | 8.3 | 5.2 | 5.6 | 6.3 | 5.9 | 8.6 |
| Entrance 95th percentile (ms) | 7,273 | 7,206 | 6,839 | 6,622 | 6,855 | 5,338 |

No single part carries the cost: leaving one out gives back part of it, and only leaving all the water out brings the field back to today's build. Whether the reduced versions meet the bounds is not measured.

**The water in one canvas** (decision 7) was measured once at 4x throttling (Chrome 159.0.8154.113, mains power, load under 1.6, 5 interleaved rounds), against v1.212.8:

| Bound | Today | New, water hidden | New |
|---|---|---|---|
| Idle median interval (≤17 ms) | 16.7 | 16.7 | 16.7 |
| Idle 95th percentile (≤34 ms) | 16.8 | 16.8 | 16.8 |
| Tap, longest frame (≤200 ms) | 117 | 100 | 184 |
| Tap, frames over 50 ms (≤5) | 3 | 2 | 3 |
| Entrance median interval (ms) | 16.7 | 16.7 | 16.7 |
| Entrance 95th percentile (≤34 ms) | 33.5 | 50.1 | 50.1 |

- Idle and tap hold.
- The entrance misses its bound by one frame, and it does so with the water hidden too, so reducing the water cannot close the gap. Round by round the entrance 95th percentile was 33.4 to 50.2 ms in production, 33.5 to 116.8 ms with the water hidden and 50.0 to 100.1 ms in the new build; over the last three rounds the medians of the three builds were 49.9, 49.9 and 50.1 ms. Without throttling, traces show no difference at start-up (longest task 64 ms in production, 64 ms without water, 67 ms with it).
- Run 7 is the valid run: idle held 16.7 ms in all 15 rows. Two later runs do not count, because the laptop fell into a second state partway through and stayed there, with every build and at low load: in the run of 10 rounds it was healthy in round 3 and drew a frame every 5 to 7 s from round 4 on, and in the next run it was healthy only in round 1. The cause is not found.
- A last attempt at 10 rounds in which production's idle median stays within 17 ms got none: other work ran on the laptop at first, and then it was on battery, where the script stops before the runs.

**The entrance bound is open.** The entrance 95th percentile is 50.1 ms in the new build against 33.5 ms in production, over the bound of 34 ms. This is neither a pass nor the exception of rule 3, since production holds the bound. The owner chose on 2026-12-28 to go to the preview without another measurement; approving the promotion accepts the open bound for this release. Letting the drift grow from zero only after a bubble's entrance was written but not measured, so it is not part of the change.

**After the release.** The owner approved the promotion of v1.213.1 on 2026-12-28, and production served it from about 13:35 UTC. No `perf.discovery_frames` event of the new version had arrived from production when this was written. The events of an Android phone (Chrome, 411 px wide, 27 bubbles) on the preview, against the same kind of phone on production before the change:

| Where, when (UTC) | Version | Frame interval p50 | p95 | Longest | Over 50 ms |
|---|---|---|---|---|---|
| Production, 2026-12-26 10:38 | before the change | 16.7 ms | 16.8 ms | 50 ms | 1 of 3600 |
| Preview, 2026-12-28 12:44 to 12:54 | v1.213.0 | 16.7 ms | 16.8 ms (33.4 ms in a sample of 33 frames) | 42 to 75 ms | 0 to 2 |
| Preview, 2026-12-28 13:30 | v1.213.1 | 16.7 ms | 16.8 ms | 42 to 100 ms | 0 to 2 |

The event carries no version, so the versions are told apart by host and time.

**The two bounds that no CI test can hold.** Frame rates depend on the GPU and the computer's load. Both were measured in run 7 above, on the build before frontend PR 1411. That PR changed how a tapped bubble is painted while it swells and flies, so the tap numbers were not measured again with it.

@spec-manual components/infrastructure/fan/web/route/discovery "Idle field of 50 bubbles" -- frontend `scripts/measure-discovery-frames.ts` on the frame reference setup, 2026-12-28, 5 rounds: median interval 16.7 ms, 95th percentile 16.8 ms.
@spec-manual components/infrastructure/fan/web/route/discovery "Tap on a bubble in a field of 50" -- the same run: longest frame 184 ms, 3 frames over 50 ms.

## Risks / Trade-offs

- [The fan who gave the feedback may still find the app too colourful, because the measured chroma falls by only 10 to 12% and the fills get lighter] → The owner looks at the preview before the promotion. Going further is an edit of the values in one table.
- [CPU throttling does not slow the GPU, and the water's canvas is drawn by it, so a phone may be slower than the measurement says] → The canvas has one pixel for each CSS px and is drawn 30 times a second. After the release, `perf.discovery_frames` carries the frame intervals of real phones, so a slow phone shows up there, and decision 8 says what gives way.
- [Endless motion keeps the GPU busy and uses battery] → The canvas is already redrawn every frame while the field is shown, and both stop in search, on the Concerts view and when the page is hidden. The Animation switch turns the motion off.
- [A bubble at the side wall drifts up to 6 px past the edge of the screen] → A name takes at most 80% of the radius, and the smallest radius is 30 px, so 6 px still leaves every name on the screen.
- [A matched card stands out less, because its fill has the same chroma as an unmatched card's] → Its border and name glow keep their strength and an unmatched card has no light at all; the preview check names this point.
- [The month-jump capsule lies over a matched card whose fill is now lighter, which could lower its icon's contrast] → The capsule's story measures the icon at 3:1 or more over the card's border and beam on 24 hues. It must read the fill from the card instead of repeating it.
- [Another engine clips an out-of-gamut colour differently] → As before; the WebKit check added by `edit-tier-view-and-unify-artist-colors` stays.
