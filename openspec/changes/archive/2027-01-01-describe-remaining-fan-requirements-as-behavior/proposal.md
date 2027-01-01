## Why

The last fan web requirements that are not about the error banner still name a cache, a hook, a browser API or
a CSS grid instead of saying what a fan sees. The rewrite also found a bug: a concert opened from the
Concerts view shows no artist hero.

## What Changes

- Discovery's two re-entry and Concerts view requirements, the navigation bar's grid, the push renewal and the
  country detection are rewritten as behaviour.
- Removed: fanart propagation, the menu-tab cache hook and the service worker registration; the behaviour a
  fan sees is held elsewhere.
- Fixed: the concert sheet shows the artist's hero also when opened from the Concerts view.

## Capabilities

### Modified Capabilities

- `components/infrastructure/fan/web/route/discovery`
- `components/infrastructure/fan/web/global/timetable-grid`
- `components/infrastructure/fan/web/global/concert-sheet`
- `components/infrastructure/fan/web/global/bottom-nav-bar`
- `components/infrastructure/fan/web/global/service-worker`
- `components/infrastructure/fan/web/global/i18n`

## Impact

`frontend`: the Concerts view keeps the artist's images, and test annotations.
