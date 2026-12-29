## Why

The `home-area-selector` spec describes a component, its bindable properties, its callback and its translation keys instead of what a fan sees. This is the change of that spec in the series that follows `describe-timetable-grid-as-behavior`.

## What Changes

- Choosing an area and the area's name become two requirements about what a fan sees.
- Changing the home area in Settings moves to the Settings spec, with the failed save, which no spec stated.
- The prompt requirements drop element and RPC names.
- No fan-visible change and no code change; only `@spec` annotations move.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/home-area-selector`: 5 requirements removed, 2 added, 3 reworded.
- `components/infrastructure/fan/web/route/settings`: 1 requirement added.

## Impact

`@spec` annotations in `frontend` tests and stories.
