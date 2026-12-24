## Why

A first-time visitor to Welcome sees a small wordmark, a headline and body text on a dark page. The owner finds it plain: nothing on the first screen makes a visitor stop. The owner reviewed a playable prototype and approved six films in which the service name fills the screen, so this change brings them to the fan web app.

## What Changes

- **A new first screen, the opening.** It comes before Screen 1 (the hero) and Screen 2 (the demo). It shows only the service name, played as an **opening film**, with the controls for the film. The headline, the text and the language choice stay on Screen 1, one scroll down.
- **Six opening films: Horizon, Scratch, Beam, Signal, Cross and Warp.** In each one LIVE and LIBERTY meet, become LIVERTY, and MUSIC joins. An electric bleed runs through the letters along the film's movement. In Signal, pieces of the letters also drop out.
- **Tabs at the bottom of the opening switch the film**, for every visitor. Horizon plays on every visit.
- **Care for visitors.** The film can be paused; a device that asks for reduced motion shows the finished name as a still picture; the film stays within the flash limit of WCAG 2.3.1; and a browser that cannot draw it shows the name as text.
- **Screen 1 loses its small wordmark**, because the opening has just shown the name. Its other content and its layout stay.
- **The ambient background takes the brand's magenta and lime** instead of cyan, and rests while the opening fills the screen.
- **A first visit on a slow network starts.** Found in the production check of v1.210.2: on Slow 4G with an empty cache the app shows "config.json: timeout" and no opening. The time limit of `/config.json` also ran while the app's own files loaded, and the stylesheet every visit loads had grown to 872 kB with brotli because it carries the fonts of the virtual ticket. Neither cause comes from the opening; they are fixed here because the change cannot be checked without them.
- **One screen's file that fails to load no longer stops the app.** Found in the same check: the start waited for the files of all four tabs. It now needs the opened screen's files only, and it reloads once when one of those cannot be loaded.
- **A start that cannot load its own script says so.** It left a blank page; the app now reloads once and then shows the static error page. The admin console, the organizer console and the venue scanner had the same fault and do the same.

The approved prototype is kept in this change as `prototype/index.html` (open it in a browser).

## Capabilities

### New Capabilities

None. The opening is a part of the Welcome screen.

### Modified Capabilities

- `components/infrastructure/fan/web/global/app-shell`: the time limit of `/config.json` counts only the time its answer takes, and a start-up script that cannot be loaded is reported.
- `components/infrastructure/admin/web/global/app-shell`, `components/infrastructure/organizer/web/global/organizer-shell`, `components/infrastructure/organizer/web/route/scanner`: a start-up script that cannot be loaded is reported.
- `components/infrastructure/fan/web/global/page-delivery`: adds a size budget for the start-up stylesheets, and that the start needs the files of the opened screen only.
- `components/infrastructure/fan/web/route/tickets`: a virtual ticket keeps its design's typefaces without a connection, which the fix of the stylesheet must not lose.
- `components/infrastructure/fan/web/route/welcome`: adds the opening, its films, tabs, pause, still picture, text fallback, flash limit and analytics; changes the ambient background; removes the kinetic wordmark of Screen 1. (Purpose) names the opening.

## Impact

- **frontend**: a new opening component and its WebGL2 renderer under `src/routes/welcome/`, the Welcome route's template and styles, `ambient-glow`, locale strings, two analytics events, stories, and the E2E tests that expect the headline or the buttons on the first screen. For the slow network: the `/config.json` request started by `index.html`, the fonts of the virtual ticket in the build, the service worker's precache and the build's size check.
- **specification**: `docs/analytics/event-catalog.md` gains `welcome.film.selected` and `welcome.hero.viewed`.
- **Not affected**: backend, proto, infrastructure. No new dependency.
- **Another change in flight**: `prepare-fan-web-for-public-launch` modifies other requirements of the same spec ("Passkey Authentication CTA", "Starting onboarding is reported"). This change leaves both as they are, so either can archive first.
