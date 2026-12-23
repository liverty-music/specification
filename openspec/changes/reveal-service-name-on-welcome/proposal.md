## Why

A first-time visitor to Welcome sees a small wordmark, a headline and body text on a dark page. The owner finds it plain: nothing on the first screen makes a visitor stop. The owner reviewed a playable prototype and approved six films in which the service name fills the screen, so this change brings them to the fan web app.

## What Changes

- **A new first screen, the opening.** It comes before Screen 1 (the hero) and Screen 2 (the demo). It shows only the service name, played as an **opening film**, with the controls for the film. The headline, the text and the language choice stay on Screen 1, one scroll down.
- **Six opening films: Horizon, Scratch, Beam, Signal, Cross and Warp.** In each one LIVE and LIBERTY meet, become LIVERTY, and MUSIC joins. An electric bleed runs through the letters along the film's movement. In Signal, pieces of the letters also drop out.
- **Tabs at the bottom of the opening switch the film**, for every visitor. Horizon plays on every visit.
- **Care for visitors.** The film can be paused; a device that asks for reduced motion shows the finished name as a still picture; the film stays within the flash limit of WCAG 2.3.1; and a browser that cannot draw it shows the name as text.
- **Screen 1 loses its small wordmark**, because the opening has just shown the name. Its other content and its layout stay.
- **The ambient background takes the brand's magenta and lime** instead of cyan, and rests while the opening fills the screen.

The approved prototype is kept in this change as `prototype/index.html` (open it in a browser).

## Capabilities

### New Capabilities

None. The opening is a part of the Welcome screen.

### Modified Capabilities

- `components/infrastructure/fan/web/route/welcome`: adds the opening, its films, tabs, pause, still picture, text fallback, flash limit and analytics; changes the ambient background; removes the kinetic wordmark of Screen 1. (Purpose) names the opening.

## Impact

- **frontend**: a new opening component and its WebGL2 renderer under `src/routes/welcome/`, the Welcome route's template and styles, `ambient-glow`, locale strings, two analytics events, stories, and the E2E tests that expect the headline or the buttons on the first screen.
- **specification**: `docs/analytics/event-catalog.md` gains `welcome.film.selected` and `welcome.hero.viewed`.
- **Not affected**: backend, proto, infrastructure. No new dependency.
- **Another change in flight**: `prepare-fan-web-for-public-launch` modifies other requirements of the same spec ("Passkey Authentication CTA", "Starting onboarding is reported"). This change leaves both as they are, so either can archive first.
