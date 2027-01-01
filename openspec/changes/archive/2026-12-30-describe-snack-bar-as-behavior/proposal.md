## Why

Requirements of `global/snack-bar` describe a custom element, service worker events and service methods, and one
behaviour is often split over two requirements. A reader cannot tell what a fan sees.

## What Changes

- Rewritten as what a fan sees: how a snack appears, its colours and contrast, swiping it away, when its time
  stops, the offer of a new version, a change that could not be saved, and floating controls.
- The shared snack bar takes one optional close label instead of a flag and a label that defaults to Japanese.
- No behaviour changes.

## Capabilities

### Modified Capabilities

- `components/infrastructure/fan/web/global/snack-bar`
- `components/infrastructure/fan/web/global/service-worker`: the requirement to apply a waiting version without
  asking is removed; the app has not done it since 2026-07-28.

## Impact

`frontend`: `shared/ui/snack-bar`, the organizer console snack bar, the update offer in `src/main.ts` (moved to a
module so it can be tested), and test annotations.
