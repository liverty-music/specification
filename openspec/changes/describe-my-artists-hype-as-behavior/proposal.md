## Why

Requirements of `route/my-artists` describe a row component, its bindings and events, CSS rules and a
service that no longer exists. A reader cannot tell what a fan sees.

## What Changes

- "Inline Dot Slider" becomes what a fan does (one tap sets a level) and what they see (the marked dot).
- The guest requirement says what a guest sees; `GuestService` is gone.
- Three requirements about the header and the line between the dots are merged into the two that remain.
- No behaviour changes.

## Capabilities

### Modified Capabilities

- `components/infrastructure/fan/web/route/my-artists`

## Impact

Test annotations and a few added checks in `frontend`. No production code.
