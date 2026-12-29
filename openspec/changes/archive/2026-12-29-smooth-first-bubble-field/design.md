## Context

Discovery's bubble canvas pastes each bubble part (body, glow, name) from a sprite that a Web Worker paints (`bubble-sprites.ts`, `sprite-worker.ts`). Until a sprite is back, `renderBubble` in `artist-bubbles.ts` draws a full-size or entering bubble directly, name included, "so its name is never late".

For a name that is expensive: the label is laid out by measuring text many times, and its halo is drawn in four passes. A guest's 50 artists arrive in one answer, so all 50 names are drawn directly in the same frame. A trace of `main` without throttling on 2026-12-29 shows two main-thread tasks of 291 and 322 ms there, made of the label layout, the text drawing and the raster of the canvas. With 4x throttling, on a Chrome whose page had a low priority (see decision 5), one task took 6.6 s.

**Measured on 2026-12-29**, Chrome 159.0.8154.113 on Windows, Intel GPU, mains power, no CPU throttling, artists 300 ms after the first ghost. Ten rounds, none discarded (the idle median of v1.212.9 was at most 17 ms in each):

| Build | Entrance p95, median | Rounds within 34 ms | Longest frame, median |
|---|---|---|---|
| v1.212.9 (before the calm colours) | 50.1 ms | 4 of 10 | 100 ms |
| `main` (`d197b65a`) | 41.7 ms | 5 of 10 | 100 ms |
| `main`, drift growing from zero after the entrance | 41.7 ms | 5 of 10 | 108.5 ms |
| `main`, names wait for their sprites | 16.9 ms | 10 of 10 | 67 ms |

Five more rounds measured how long a name waits for its sprite after its ghost turned into the artist, while other sessions worked on the laptop. In the prototype of the last row the first name came after 38 to 80 ms and the last after 372 to 486 ms. A second prototype also faded each name in and painted the names before the bodies: its last name came after 379 to 439 ms, with an entrance p95 of 16.9 to 17.3 ms.

On fans' devices, `perf.discovery_reveal` has a median of 331 ms from the first ghost to the first name (26 page loads since 2026-12-16), close to the 360 to 370 ms of the measured setup.

## Goals / Non-Goals

**Goals:**

- The entrance holds its bound in at least 10 counted rounds, by removing the work that breaks it.
- The measuring script measures the entrance a fan sees.
- The next release can be judged from fans' devices.

**Non-Goals:**

- The app's start-up work, which overlaps the entrance and dominates it at 4x throttling.
- The idle and tap bounds and their setup.
- The look of the film, the drift and the water.

## Decisions

### 1. A name is only ever pasted from its sprite

`renderBubble` draws a name when its sprite is there and leaves it out otherwise. This holds on every device: a browser without the worker paints four sprites per frame on the main thread, which is already bounded. `renderBubbleText`, `labelLayout`, its cache and the font bookkeeping leave the canvas component, because nothing draws a name directly any more. The body of a bubble is still drawn directly until its sprite is back: it is one gradient, and the prototype held the bound with it.

This removes a rule (when to draw a name directly) instead of adding one. If the worker fails, `failWorker` already moves its requests to the main thread, so no name is lost.

**The cache keeps what is on screen.** `BubbleSprites.store` closes every sprite once it holds 400, which a few taps can reach. Today the direct drawing hides that; without it, every name on screen would vanish until it is painted again. So a full cache drops the sprite that was looked up longest ago instead. Every sprite on screen is looked up in every frame, and a full field needs far fewer than 400, so a visible one is never dropped.

The other text the main thread drew while the field ran was the absorption animator's `fillText` fallback, which drew the tapped name until its sprite was back. It is removed too, so an absorbing bubble carries its name only from the sprite. The orb renderer draws no text.

Rejected:

- Drawing a few names directly per frame: a second path to keep identical to the sprite, for names that arrive in under half a second anyway.
- Painting names before bodies in the worker: measured, and the last name still came after about 0.4 s.
- Letting the drift grow from zero after the entrance: measured, no effect.

### 2. A name fades in from the time its sprite is ready

The name's alpha is the smaller of today's value, which follows the bubble's opacity, and a clock of 150 ms of real time that starts when the name's sprite becomes available. A change of the device pixel ratio drops all sprites, and the names then fade in again the same way. Without the clock, a name whose bubble is already opaque would jump in at full strength. 150 ms is the length of today's in-place reveal. Under reduced motion the name appears at once.

The fan sees the names arrive one after another over about half a second. Today they appear together, after the animation has stood still.

### 3. The route tells the canvas whether this is the field's first display

`attached()` takes any artists it finds for a cached field and skips the entrance. That is wrong when the start-up load was faster than the canvas. `ArtistBubbleStore.prepareEntry()` already returns whether the field is shown for the first time, so the route passes that to the canvas as a bindable, and `fieldDrawn` starts from it.

### 4. The entrance is judged without CPU throttling

The owner decided this on 2026-12-29. The bound stays 34 ms. The condition is looser than 4x, for two reasons:

- At 4x the app's start-up work runs for several seconds and overlaps the entrance, so the figure judges the start-up and not the bubbles. One round with a 4x throttle gave a p95 of 567 ms even with the names fixed.
- No 4x round counted on 2026-12-29: v1.212.9 had an idle median of 33 ms, over the 17 ms a round needs.

Without throttling the artists follow the first ghost at about the same distance as on fans' devices. The figures of decision 6 then show what phones really do. The bounds for the idle field and for a tap keep the 4x setup.

### 5. The measuring script plays the entrance and keeps the page at normal priority

- **Order of arrival.** The mocked answers wait until 300 ms after the first ghost is drawn.
- **A check.** When the window opens, the script stops unless every bubble shown is a ghost that is bleeding in. Counting the bleeding bubbles alone is not enough: after decision 3, a field that starts with artists bleeds in too, and would be measured without the arrival of the names.
- **Two throttling rates.** The entrance is measured in a page without throttling, idle and tap in a page at `--throttle`.
- **The names are timed on a settled field.** A name cannot show before its bubble has bled in, so with the artists 300 ms after the first ghost the time until all names are shown measures the entrance. In the 10 counted rounds of task 4.2 the last name came 924.5 ms after the first ghost on both `main` (`be7d7c86`, which drew names directly) and the new build, about 620 ms after the artists. The script therefore times the names in a third page, whose artists arrive 2.2 s after the first ghost, when the field has settled; the figures it prints for the names are of that situation, not of a first visit. The owner decided on 2026-12-29 that the 600 ms is measured on such a field, so the requirement and the scenario "Fifty artists arrive at once" say "bled in". On a first visit the entrance holds the names back, and no bound covers that time. The time ends in the frame that first draws the last name, which reaches full strength 150 ms later.
- **Priority.** Windows ran the measured Chrome's renderer at idle priority (4 instead of 8), at about 60% of its speed (a compute loop did 256 to 355 rounds against 506 to 560). This is the likely cause of the runs that slowed down partway. The README starts Chrome with `--disable-backgrounding-occluded-windows`, `--disable-renderer-backgrounding`, `--disable-background-timer-throttling` and `--disable-features=UseEcoQoSForBackgroundProcess,CalculateNativeWinOcclusion`. Which of them matters was not separated.
- **Performance cores for 4x.** On this laptop (Intel Core 7 150U) the 4x idle field of `main` had a median of 33 to 66 ms in 14 of 14 rounds, and 16.7 ms once the measuring Chrome was pinned to logical processors 0-3, the performance cores. The README says how to pin it.

### 6. Events name the release, and the frame event carries the entrance

- `release_version` is added to every event of the page in `before_send`, from `releaseVersion` of the app config. It is not a super property next to `display_mode`: a super property is stored on the device, so after a rollback the older build would keep stating the newer release. Putting it on `perf.discovery_frames` alone would leave the same question open for every other event.
  - Found on 2026-12-29: a local build is not without a release version yet. The frontend's `public/config.json` sets `releaseVersion` to `dev`, and so does the dev overlay's `fan-web-configmap.yaml`. Task 3.1 has to keep `dev` out of the events too, or "Local build" holds only in a test that removes the key.
  - Done by removing the key from `public/config.json`. The dev overlay keeps `dev`: it is that deployment's label, as Settings shows it.
- After the fan turns analytics on again, `display_mode` is registered before `opt_in_capturing()`, which sends `$opt_in` and a page view still owed at once.
- The first start after a release reads that release's `/config.json`. Found on 2026-12-29 (task 3.3): the worker in control is still the previous release's, and it answered with the copy it kept, so the new code started with the old config and stated the old release.
  - `scripts/build.ts` names each build in `index.html` (`<meta name="app-build">`, a random id), and the page asks for `/config.json?build=<id>`. Both `config-prefetch.js` and `loadAppConfig` read the name from the page. The old worker matches its kept copy by the whole URL, so it reads the network. A fix in `sw.ts` alone would have worked only from the release after.
  - `config-prefetch.js` is not hashed, and the old worker answers it from its precache with the old script. The global it hands over is renamed, so the new app does not take that answer.
  - The worker keeps the copies of the last two builds, the two that can run on a device at once: the page it precached and the page the server answers. Keeping only the last one failed a start of the precached page on a network that neither answers nor fails, after a newer build had been opened.
  - It no longer drops the copies on activate: the address keeps builds apart, and dropping them left an updated app unable to open without a connection until its next start online. When the network fails, the newest copy answers any build.
  - The id is in the entry page alone, not in a file under `assets/`, so no hashed name changes with it.
  - When this fix merged, `/` was answered from the precache with the old entry page, a consistent old app until the update applies. `keep-every-release-loadable`, merged right after and released as v1.215.1, precaches files under `assets/` only, so `/` also reads `index.html` from the network, and the worker's own page is its offline page.
  - During a rollout, a new page can reach an old pod and keep the old config under the new name. The next start refreshes it.
- `perf.discovery_frames` (emitted by the frontend) gets `entrance_frames`, `entrance_p95_ms` and `entrance_longest_ms`, over the 2.2 s after the first bubble is drawn. They are absent when no field bled in, or when the visit ended or the field was paused earlier.

### Preview

No preview. The change adds no screen, and what a fan could miss is measured: the frame intervals by the script, the order of the names by tests. It is released directly.

### Approval before archive

Needed, because the way the names appear changes. The owner looks at Discovery in production; the closing page shows a recording of the names before and after.

The owner approved the change on 2026-12-29, after the closing page.

## Results

Measured on the implementation on 2026-12-29: `main` at `be7d7c86` (before the change) against the branch, Chrome 159.0.8154.113 on Windows, Intel GPU, mains power, 412 × 1,200.

**The entrance and the names (task 4.2), no CPU throttling, medians of 10 rounds, none discarded.** "Frame budget holds" and "Fifty artists arrive at once" both pass.

| | `main` | Branch | Bound |
|---|---|---|---|
| Entrance p95 frame interval | 50.1 ms | 17.0 ms | 34 ms |
| Entrance longest frame | 108.5 ms | 67 ms | |
| All 50 names shown, artists arriving at a field that has bled in | 208.5 ms | 387 ms | 600 ms |
| Last name after the first ghost, on a first visit | 924.5 ms | 924.5 ms | |
| Idle median interval | 16.7 ms | 16.7 ms | |

In the app at 412 × 915, a cold visit bleeds in all 39 bubbles on both builds. A load whose artists arrive before the canvas bleeds in none on `main` and all 39 on the branch. Every name is shown after each of 15 taps, none disappears once shown, and the console has no error. A name new after a tap waits at most 44 ms behind its bubble for its sprite.

**Idle and tap at 4x (task 4.3), medians of 5 rounds, none discarded.** Chrome pinned to the performance cores, a fresh Chrome per round, the build order alternating, mains power, other sessions working on the laptop (WSL load 10 to 19). The branch passes: no interval is more than 10% longer, and it has fewer frames over 50 ms after a tap.

| | `main` | Branch |
|---|---|---|
| Idle median interval | 16.7 ms | 16.7 ms |
| Idle p95 interval | 16.8 ms | 16.8 ms |
| Longest frame after a tap | 100 ms | 101 ms |
| Frames over 50 ms after a tap | 5 | 3 |

Earlier attempts judged nothing: 3 of the first 5 rounds counted and the laptop slowed during them, none of 14 rounds counted before Chrome was pinned, 35 runs stopped because the laptop ran on battery, and a restart of Windows interrupted the next run after one complete round (idle 16.7 ms on both builds, frames over 50 ms after a tap 5 and 0).

**Production (tasks 5.1 and 5.2), 2026-12-29.** Release v1.215.0 (frontend 3fba461a) went out at 07:19 UTC. v1.215.1, a release of another change that contains it, replaced it during the check, and production served v1.215.1 at the end.

- `/discovery` draws its bubbles and names with no console error, on v1.215.0 (Chrome on Windows) and on v1.215.1 (412 × 915).
- The served page asks for `/config.json?build=<id>`, and the service worker keeps the copy under that address.
- `perf.discovery_frames` arrived in PostHog with `release_version` v1.215.0. Three events of cold visits on the measuring laptop (Windows Chrome, a new profile per visit), no CPU throttling; the second was added at the close-out from PostHog:

| Sent (UTC) | `entrance_frames` | `entrance_p95_ms` | `entrance_longest_ms` |
|---|---|---|---|
| 07:46:23 | 102 | 33.4 | 217 |
| 07:47:54 | 104 | 33.3 | 234 |
| 07:48:33 | 106 | 16.9 | 250 |

All three are within 34 ms. Each entrance also had a frame over 200 ms, which the bound does not cover; the longest on the local server was 67 ms, and the cause of the difference is not established.

At the close-out, one visit from an installed app on Android (v1.215.1, 08:02:39 UTC) had an entrance of 128 frames with a p95 interval of 16.8 ms and a longest frame of 50 ms: no frame over 200 ms there. It is a single visit.

The check also sent one event that measures nothing about the app (07:47:10 UTC, `entrance_p95_ms` 1001): its window was behind another one, so Chrome drew once a second.

Not observed in production: a first start after a release while the previous release's worker is in control. No device held v1.214.6's worker when v1.215.0 went out. The test "First start after a release" covers it.

**Scenarios verified by measurement.** Frame intervals depend on the GPU and the load of the computer, so no CI test can hold these two bounds:

- @spec-manual components/infrastructure/fan/web/route/discovery "Frame budget holds" -- measured with `frontend/scripts/measure-discovery-frames.ts` on the frame reference setup without CPU throttling, 2026-12-29: median of 10 rounds, none discarded, 95th-percentile interval 17.0 ms (bound 34 ms; `main` before the change 50.1 ms)
- @spec-manual components/infrastructure/fan/web/route/discovery "Fifty artists arrive at once" -- measured in the same rounds: all 50 names first drawn after a median of 387 ms, and so at full strength after 537 ms (bound 600 ms)

## Risks / Trade-offs

- [On a slow phone the names take longer than half a second, because the worker is slow too] → `first_name_ms` and `all_names_ms` of `perf.discovery_reveal`, now with the release version, show it before and after. Today the same phone would stand still for that time.
- [The entrance bound no longer covers slow computers] → the entrance figures from fans' devices replace that part.
- [A laptop under load gives wrong numbers] → a round counts only when the idle median of the base build is at most 17 ms, and discarded rounds are reported.
