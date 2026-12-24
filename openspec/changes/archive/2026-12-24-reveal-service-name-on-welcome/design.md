## Context

Motivation and scope: proposal.md. The state this design starts from:

- `src/routes/welcome/welcome-route.html` stacks two snap points in one scroller (`scroll-snap-type: y mandatory`): `<welcome-hero>` (the spec's Screen 1) and `.welcome-demo` (Screen 2, only with preview data). Behind both, a fixed canvas with the `ambient-glow` attribute draws drifting motes in 2D.
- `welcome-wordmark` shows "Liverty Music" as a small line with a moving gradient at the top of the hero.
- `index.html` already loads Righteous from Google Fonts. `Caddyfile` sends a Content-Security-Policy without `unsafe-eval`; the dev and preview servers send the same one.
- The app already draws with WebGL on the virtual ticket (PixiJS, `src/routes/tickets/virtual-ticket/`), with `data-drawn` as the signal its E2E tests wait for.
- `IAnimationPreference.reducedMotion` is the app's one observable reader of the device's reduced-motion setting.
- `prototype/index.html` in this change is the picture the owner approved on 2026-12-23. It is one HTML file: raw WebGL2, no library, about 80 kB of source. It also holds the code of ten films that were not chosen; they are not ported.

No value on this screen comes from an RPC, and nothing is written.

## Goals / Non-Goals

**Goals:**

- The six films in the app look like the prototype, picture by picture.
- The first text of the page does not wait for the renderer.
- The film's timing, the resolution rule and the flash limit are tested without a person watching.

**Non-Goals:**

- A new layout for Screen 1. The prototype's second view was a stand-in to show where the text goes; Screen 1 keeps its current layout without the wordmark.
- The prototype's "hide" button and its address hash. They were there for the review.
- A choice of film from the outside (configuration, campaign, A/B test). The tabs are the only switch (owner, 2026-12-23).
- Sound.

## Decisions

### 1. The opening is a component of its own before the hero

`<welcome-opening>` is the first child of the route's scroller and a snap point of `100svh`. The hero and the demo stay where they are, so every requirement that speaks of Screen 1 and Screen 2 holds as written, and `prepare-fan-web-for-public-launch`, which modifies two of them, does not collide with this change.

*Alternative: make the hero itself the opening and move its text to a new screen.* It renumbers the screens in six requirements, two of them modified by the other change, for the same picture.

### 2. Raw WebGL2, loaded after the text

The renderer is a module without a framework: `opening-renderer.ts` (context, buffers, passes), `opening-films.ts` (the six films) and one `.glsl` file per shader, imported as text. The component imports it with `import()` after the first render, so the route chunk does not grow by it.

Each picture takes three passes: the words as distance fields into one buffer, one channel per word; the film's scene; and the post pass (bloom, bleed, tone). A film is two pure functions of time: where the letters stand, and what the scene's uniforms are. `render(film, t)` therefore gives the same picture for the same `t`, which decisions 5 to 7 rely on.

Only the selected film's shader is compiled when the opening starts. The other five compile one by one while the browser is idle, and at once when their tab is selected.

*Alternative: PixiJS, which the virtual ticket uses.* The films have no scene graph: each is one full-screen shader. PixiJS would add its download to the first page a visitor sees and nothing to the picture.

*Alternative: six videos.* They cannot fit both a phone and a wide screen, cannot react to a tap, and weigh megabytes.

### 3. The name is text first

The opening holds the name as real text in Righteous, sized to the width of the screen. The canvas is `aria-hidden`. When the first picture is drawn, the component sets `data-drawn="true"` on its host and the text becomes visually hidden, still read by assistive technology. The headline of Screen 1 stays the page's `h1`; the name is a paragraph, as the wordmark was.

The letters of the film are drawn from the same Righteous face (`document.fonts.load`). When the face does not arrive within 3 seconds, WebGL2 is missing, a shader fails or the context is lost and not restored within 3 seconds, the text stays or returns, the tabs and the pause control are not rendered, and the cause is logged through `ILogger` as a warning. There is no silent `catch`.

**Found while implementing (2026-12-23).** A browser without a graphics processor still offers WebGL2, drawn in software. At a phone's size a picture then takes about a second, and the page answers no tap meanwhile: eight existing E2E tests of Welcome timed out. The renderer therefore refuses such a context (`failIfMajorPerformanceCaveat`, and the renderer's name, because browsers do not refuse every one), and the visitor reads the name as text. The tests of the film lift this refusal, as no CI machine has a graphics processor.

### 4. The controls

- **Tabs.** A radio group in the shape of Material 3 tabs, like `welcome-language-picker`: native radio inputs give the single choice, the arrow keys and the selected state. ARIA tabs are not used because no tab panel exists: the picture is hidden from assistive technology. A radio that is already checked fires no `change`, so replaying listens to the label's click. The implementer looks up the sizes and colours of M3 tabs in the `m3-design` skill.
- **Pause** toggles its label between pause and play.
- **Scroll** uses `scrollIntoView` without a behaviour, like `scrollToPreview`; the scroller's CSS decides between smooth and instant.
- The controls keep clear of the device's safe area.

**Found while implementing (2026-12-23).** In the prototype a tap only strengthened the bleed; no approved film used the tapped point. The spec asks for a burst from that point, so for the half second of a tap the bleed runs along the rays from it, also when the film bleeds by itself meanwhile.

### 5. The film's clock

The clock is wall time minus the time spent paused, in the background or out of view. An `IntersectionObserver` on the opening and `visibilitychange` start and stop the loop. While the visitor scrolls towards Screen 1 the picture recedes (it grows, blurs and dims with the scroll position), as in the prototype.

`ambient-glow` gets a bindable that stops its loop, bound to "the opening fills the viewport", so two canvases never draw at the same time. Its cyan sprite (`oklch(… 200deg)`) becomes two, in the brand's magenta and lime.

Leaving the route stops the loop and frees the context (`WEBGL_lose_context`), so repeated visits do not use up the browser's contexts.

### 6. Resolution follows the drawing time, not the display's rate

The buffers start at the device's pixel ratio, at most 1.75 and at most 2.1 million pixels. After every 24 pictures, or fewer when they take longer than 0.6 seconds, the renderer looks at the median interval, and moves the resolution by a factor of 0.82, to about 0.4 of the start at the lowest.

- **Late.** Above 21 ms the resolution goes one step down.
- **In time.** After two windows in time it goes one step up. When the pictures are late again before that step has lasted 16 windows, it goes back down, and the next try waits four times longer.
- **No gain.** When three steps bring no gain of 15%, or at the lowest resolution, the full resolution is tried for one window. If it is as fast, the display itself is slow: the full resolution stays. If it is slower, the device goes back. Either way 1.25 times the pace it can keep becomes the new limit, until it is seen to do better.

On a slow display the picture is softer while the rule finds this out: five windows of 24 pictures, 3 seconds at 40 Hz.

The rule is a pure function of the intervals and is unit-tested with simulated devices. Three findings shaped it:

- A laptop on battery refreshed at 41 Hz, and the prototype dropped to 37% resolution for nothing (2026-12-23).
- In v1.210.0 in production, the scripts of the starting app held up single pictures for 100 to 800 ms. The rule took the mean and only ever lowered the resolution, so the picture stayed at 45%.
- In v1.210.1, a slow display whose first pictures the starting app held up stayed at 37%: the end of the busy start looked like a gain of the smaller picture. A gain now begins the count of the three steps anew. In a simulation of 48 kinds of busy starts with 300 runs each, the full resolution was back 3.9 seconds after the start was over at the latest.

### 7. The flash limit is measured in CI

The test renders each film at a fixed step of 1/30 s, reduces each picture to a 16×12 grid of relative luminance, counts pairs of opposing changes per cell in every 1-second window, and fails when more than 25% of the cells flash more than 3 times. This is the prototype's own check; its highest result on the approved films was 19% (Scratch; Horizon 4%). Because pictures depend only on `t`, the result does not depend on the speed of the machine.

It runs in the Vitest browser project, in Chromium with software WebGL, on small buffers (320×180 and 180×390), one test per film.

**Found while implementing (2026-12-23).** The prototype's check did not tap the name. With a tap every 0.6 seconds, the soonest the spec allows, Signal flashed over 35% of the picture on a PC-shaped screen and 32% on a phone-shaped one. The opening therefore counts a tap at most once a second, for every film: that leaves 10%, and "at most once per 0.6 seconds" still holds. The test draws the pictures at half a pixel per CSS pixel, because software WebGL needs 60 to 110 ms for one at full size and about 25 ms at half.

### 8. Colours come from the tokens

The renderer reads `--color-brand-primary` and `--color-brand-accent` once at the start, converts them to linear light, and passes them to the shaders. Cross also lights its stage in the brand's blue (`--color-brand-secondary`), read the same way. Magenta and lime light add up to white. The prototype has the numbers written into its shaders, close to the tokens; where a film brightens them, the port keeps the factor and not the number.

### 9. Analytics

Both events are sent by **frontend** and are added to `docs/analytics/event-catalog.md` first, as `dormant`. They turn `active` once the frontend release that sends them is in production, so that the weekly drift check does not report them before then.

| event | when | properties |
|---|---|---|
| `welcome.film.selected` | the visitor selects another film | `film`, `trace_id?` |
| `welcome.hero.viewed` | Screen 1 first comes into view on a visit to the page | `film`, `trace_id?` |

`film` is `horizon`, `scratch`, `beam`, `signal`, `cross` or `warp`. The share of `/welcome` page views that lead to `welcome.hero.viewed` shows how many visitors never get past the opening, which is this change's main risk; `onboarding.started` shows whether the page still starts as many onboardings.

### 10. How it ships

- **Preview: no.** The release goes straight to production. A reworked main screen would normally go to the preview hostname first; the owner decided against it on 2026-12-23, because the product has no users yet.
- **Approval before archive: needed.** The change alters the UI, and CI cannot judge the picture or a real phone's speed. The owner looks at `https://liverty-music.app/welcome` on a PC and an Android phone: the six films, how smoothly they run on the phone, the way down to the demo, and a first visit on a slow network (decision 11).

### 11. A first visit on a slow network starts

The owner found it in the check of v1.210.2, and it was reproduced on production (Slow 4G, empty cache): the page shows "config.json: timeout". Two causes, both older than the opening:

- **The limit ran past the answer.** `config-prefetch.js` starts the request with `AbortSignal.timeout(5000)`, but the answer was read by the app's entry script, after it had loaded. The signal also aborts reading the body, so an answer that arrived in 0.6 s was thrown away when the script took more than 5 s. `config-prefetch.js` now reads the body as soon as it arrives and hands the whole answer over. The file has no hash in its name, so the service worker of the previous release serves its old copy to the new app; the answer therefore has a new name, and an app that does not find the name it knows sends the request itself.
- **The stylesheet carries the ticket fonts.** Since the Bun build (v1.206.6) the entry stylesheet embeds them as data: URLs: 872 kB with brotli, of which 32 kB is left without them (measured on production v1.210.2, 2026-12-24). Bun embeds every file under 128 KiB that a stylesheet names, unless its type has the `copy` loader. The build gives fonts that loader, so they become files of their own, loaded only when something draws with them. The budget of 50 kB is checked in the build, like the JavaScript budget.

The embedded fonts were also what made a virtual ticket keep its typefaces without a connection: the service worker precaches scripts, stylesheets and pages, not font files. The precache therefore takes the ticket fonts too. The service worker downloads them after the first screen, so they do not delay it.

**One stylesheet for every screen stays.** Bun loads no CSS at run time, so it puts the CSS of the lazily loaded screens into the entry stylesheet too: that is most of the 32 kB. It also writes a stylesheet for each lazily loaded chunk, which nothing loads, but which every service worker downloaded (each copy with the embedded fonts, 9.6 MB of precache in all). The build deletes these; with the fonts as files, the precache is 4.7 MB. *Alternative: load a screen's CSS with the screen, as Vite did.* It would save about 15 kB on the first visit and needs a loader of our own around every `import()` of the build.

*Alternative: only raise the 5 seconds.* A first visit on a slow network would still download 872 kB before the first screen, and a slower network would fail the same way.

### 12. The start needs the files of the opened screen only

Found while testing decision 11: the route table of `app-shell.ts` imports the four tab screens and the router waits for them before its first navigation, so one file that fails to load stops the app on every address, `/welcome` included, with the error page "TypeError". The owner asked for the fix on 2026-12-24. It is older than the opening.

- **Every screen is imported when it is first opened**, and the others ahead of need once the first screen is shown, as the screens off the navigation bar already are.
- **The bar's tabs come from the app's route table.** The published Aurelia router (2.0.0-rc.2) leaves a route that is imported on demand out of its navigation model. `bottom-nav-bar` "Active tab reflects the displayed route" already asks for the app's route configuration, so that spec does not change. *Alternative: wait for an Aurelia release with on-demand routes (aurelia/aurelia#2556, merged, not published).* The app would keep stopping until then.
- **The reload during start-up works again.** It listened for `vite:preloadError`, which nothing sends since the Bun build, so a file that a release removed stopped the start instead of reloading. The opened screen's import now reloads the app itself, at the start as later, and the listener is gone. The change `prepare-production-for-public-launch` states this behaviour ("The app reloads itself when a screen's files are gone": to start or to open a screen, at most once in 1 minute, not while offline) and is not archived yet. The new requirement here says the same for the start and adds no other rule.

### 13. A start-up script that cannot be loaded is reported

Found in the production check of decision 12: when the entry script itself cannot be loaded, the page stays blank, with no reload and no message, and an app opened from the home screen has no reload button. The entry script cannot report its own failure.

This is required already: "Bootstrap failures SHALL surface a static error page" covers any failure between the page load and the start, and `prepare-production-for-public-launch` "The app reloads itself when a screen's files are gone" covers a file the app needs to start. So it is fixed here, with the same rules: reload once while online, at most once in 1 minute, then the error page. What watches the entry script must not be part of it: it is a script file of its own (`start-guard.js`), loaded before the entry script and the stylesheets, because the page's Content Security Policy allows no inline script.

The admin console, the organizer console and the venue scanner stayed on their loading text in the same way, so all four pages load the guard and their specs gain the same scenario.

**Limit:** when the guard cannot be loaded either, the page stays blank. That takes both files failing together, which in practice is the connection dropping right after the page arrived on a first visit in a browser tab; an installed app has both in its service worker. *Alternative: the guard inline in each page, allowed by a hash in the Content Security Policy.* It has no file of its own to fail, but adds a hash that each of the four Caddy configurations must keep equal to the script.

## Risks / Trade-offs

- **The text and the buttons move one screen further down.** A visitor who does not scroll never reads what the service does, and a returning fan scrolls past two screens to `[Log In]` → a scroll control, a snap to the next screen, and `welcome.hero.viewed` to see it in numbers. This follows from the owner's decision to give the first screen to the name.
- **An old phone may be too slow even at the lowest resolution** → the film keeps its duration and skips pictures; the owner checks a real Android phone in production before the archive.
- **Every visitor sees the names of the films** → decided by the owner; the tabs can later be removed without touching the films.
- **Battery** → the loop runs only while the opening is in view, and the pause control stops it.
- **Software WebGL is slow in CI** → E2E tests wait for `data-drawn`, never for a time, and tests that are not about the opening scroll past it at once.

## Migration Plan

1. Merge the catalogue entries (specification), then the frontend change.
2. Publish a frontend release and check it in production.
3. To go back: revert the pin bump (cloud-provisioning `docs/runbooks/prod-image-tag-pinning.md`). No data is involved.
