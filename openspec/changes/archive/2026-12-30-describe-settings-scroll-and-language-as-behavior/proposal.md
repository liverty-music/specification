## Why

Four requirements of `route/settings` describe template bindings, grid tracks, error classes and
translation keys. A reader cannot tell what a fan sees.

## What Changes

- The scrolling and the language sheet requirements say what a fan sees and does.
- The consent toggle binding and the header label requirements are removed: other requirements already state
  what a fan sees.
- No behaviour changes.

## Capabilities

### Modified Capabilities

- `components/infrastructure/fan/web/route/settings`

## Impact

Test annotations in `frontend`. No production code.
