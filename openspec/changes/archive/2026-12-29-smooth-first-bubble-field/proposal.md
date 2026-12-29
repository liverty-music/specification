## Why

While Discovery's first bubbles appear, the animation stutters: when the artists arrive, the app draws about 50 artist names itself in one or two frames, and each of those frames takes 100 to 300 ms on a laptop. The 95th-percentile frame interval has to be at most 34 ms. Over 10 rounds on 2026-12-29 its median was 50.1 ms in v1.212.9 and 41.7 ms in today's `main` (`d197b65a`), so the release of the calm colours did not cause it.

The way this bound was measured was also wrong. The measuring script answered every request at once, so the artists arrived before the ghost bubbles, and the app then showed the field without its entrance: the script timed an entrance that never played.

## What Changes

- **Artist names.** A name appears once it is prepared off the main thread, and fades in from then. The app no longer draws names itself in the meantime. When 50 artists arrive at once, their names fade in one after another over about half a second, instead of all together after a pause.
- **Missing entrance (bug fix).** On a first visit whose artists arrive before any ghost bubble is drawn, the bubbles bleed in, as the spec already asks. Today they appear in place.
- **How the entrance is judged.** Its bound stays 34 ms, but it is measured without CPU throttling. The owner decided this on 2026-12-29. It is a looser condition than today's 4x; the idle and tap bounds stay at 4x.
- **Measuring script.** It lets the ghosts appear before the artists, refuses a run that did not start with ghosts bleeding in, and its instructions keep Chrome from lowering the priority of the measured page.
- **Numbers from fans' devices.** Every analytics event of the fan app names the release that sent it, and `perf.discovery_frames` also carries the figures of the entrance.
- **Unchanged.** The look the owner approved: the pale film, the drift of 6 px, the water, and the timing of the glow and the bodies.

No new analytics event is needed: `perf.discovery_frames` measures this, with three more properties.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/route/discovery`: when an artist name appears, the condition under which the entrance's frame bound is measured, the entrance of a first field that starts with artists, and the entrance's figures in the frame-timing event.
- `components/infrastructure/fan/web/global/analytics`: events state the release of the app.
- `components/infrastructure/fan/web/global/service-worker`: the app starts with the configuration of its own build, so the first start after a release does not use the previous release's.

## Impact

- **specification**: the event catalogue (`docs/analytics/event-catalog.md`).
- **frontend**: the bubble canvas, its frame timings, the Discovery route, the analytics service, `scripts/measure-discovery-frames.ts` and its README section, the config request (`config-prefetch.js`, `loadAppConfig`, the build and the service worker), and their tests.
- No proto, backend, database or infrastructure change.
