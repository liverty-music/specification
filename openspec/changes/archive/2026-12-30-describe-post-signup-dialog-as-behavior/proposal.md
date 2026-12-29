## Why

Some `post-signup-dialog` requirements describe a binding, a storage marker or the auth callback route instead of what a fan sees. This is the change of that spec in the series that follows `describe-timetable-grid-as-behavior`.

## What Changes

- The binding requirement is removed; the words requirement and the marker requirements say what a fan sees.
- The first sign-up requirement states the condition the app already applies and no spec stated: the account must be new.
- No fan-visible change and no code change; only `@spec` annotations move.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/post-signup-dialog`: 3 requirements removed, 1 added, 4 reworded.

## Impact

`@spec` annotations in `frontend` tests.
