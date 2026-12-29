## Why

Requirements of the fan web `ui-primitives` spec describe custom elements (`<svg-icon>`, `<state-placeholder>`, `<circular-progress>`), their attributes and a screenshot test, instead of what a fan sees. This is the third change of the series that follows `describe-timetable-grid-as-behavior`.

## What Changes

- The icon requirement moves to `design-tokens` as a rule about icon sizes and colour.
- The state placeholder requirement becomes "An empty screen or section says so in its place", for the three screens that use it.
- The circular progress and button variant requirements drop element names and the screenshot scenario.
- No fan-visible change and no code change; only `@spec` annotations move.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/ui-primitives`: 3 requirements removed, 2 added, 3 reworded; Purpose edited.
- `components/infrastructure/fan/web/global/design-tokens`: 1 requirement added.

## Impact

`@spec` annotations in the `svg-icon`, `state-placeholder` and `button` stories of `frontend`.
