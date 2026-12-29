# Tasks

## 1. specification: the event catalogue (global/analytics; design.md decision 6)

- [x] 1.1 In `docs/analytics/event-catalog.md`, add `entrance_frames?`, `entrance_p95_ms?` and `entrance_longest_ms?` to the row of `perf.discovery_frames`, name the requirement "The entrance's frames are reported" there, and describe the properties that every page event carries (`display_mode`, `release_version`) in a short section. Verify that `origin/main` holds them before the frontend code merges.

## 2. frontend: the names and the entrance (route/discovery; design.md decisions 1 to 3)

- [x] 2.1 Draw a name only from its sprite, with the 150 ms fade of decision 2, and remove the direct drawing and its layout cache from `artist-bubbles.ts`. Replace the test of "Name preparation has not finished", which pins the direct drawing: the body is drawn, no text is drawn or measured on the canvas, and the name fades in once its sprite is there. Quote its failure on today's code and its pass. "Normal frame rate", "Slow frames" and "Reduced motion" pass with a prepared name, and the marks of "A name appears after its bubble" still fire in the frame that shows the name.
- [x] 2.2 Drop the sprite looked up longest ago when the cache is full, instead of all of them (decision 1). Test that a field whose sprites are looked up every frame keeps its names while more than 400 sprites are painted, and quote its failure on today's `store` and its pass.
- [x] 2.3 Pass the field's first display from the route to the canvas (decision 3). Test "First field starts with artists" with artists present when the canvas attaches, and quote its failure on today's code and its pass. The test of "Re-entry" keeps `entrance: false` for a field shown before.
- [x] 2.4 Search the bubble code for other text drawn or measured on the main thread while the field runs (the class of this bug), and fix or report each in the PR.
- [x] 2.5 Verify in the app on a local server, at 412 × 915, that a cold visit and a page load whose artists arrive first both bleed in, that every name appears and stays through 15 taps, and that the console has no error. Attach a screen recording of the names of today's `main` and of the new build to the PR.

## 3. frontend: the numbers from fans' devices (design.md decision 6; after 1.1 is on `main`)

- [x] 3.1 Register `release_version` with `display_mode`. Tests: "Event of a released app", "Release after analytics is turned off and on again", "Local build".
- [x] 3.2 Add the entrance's figures to `FrameTimings` and `perf.discovery_frames`. Tests: "Cold visit is reported with its entrance", "Re-entry has no entrance to report", "Entrance cut short".
- [x] 3.3 Make the first start after a release read that release's `/config.json` (design.md decision 6). Tests: "First start after a release" and "Without a connection after an update".

## 4. frontend: the measuring script (design.md decisions 4 and 5)

- [x] 4.1 Change `scripts/measure-discovery-frames.ts` as decision 5 says, print the time until all names are readable, and describe the Chrome flags and both throttling rates in README "Measuring Discovery's frame rate". Verify that a run whose answers come at once stops with the message that the field did not start with ghosts, on `main` before this change and on the new build.
- [x] 4.2 With the laptop on mains power, compare `main` before this change with the new build until 10 rounds count: "Frame budget holds" and "Fifty artists arrive at once". Record the medians, the rounds and the discarded ones in design.md. Ask the owner for a quiet time when no round counts.
- [x] 4.3 In the same session, run 5 rounds of the idle and tap scenes at 4x on both builds and record them. The new build is no worse than the old one: each interval at most 10% longer, and at most one more frame over 50 ms after a tap.

## 5. frontend: release

- [x] 5.1 After the PRs of groups 2 to 4 have merged and the push-path image of the last one is built, publish the release. Verify with a read-only check that production serves it and that `/discovery` draws its bubbles and names with no console error.
- [x] 5.2 Verify that a `perf.discovery_frames` event of the new release has arrived in PostHog with `release_version` and the entrance's figures. Opening Discovery once in production sends one. Record it in design.md.
