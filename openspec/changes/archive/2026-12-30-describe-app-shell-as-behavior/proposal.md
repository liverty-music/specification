## Why

Seven requirements of `global/app-shell` describe an interceptor, a method, CSS declarations or a
configuration file, and some of what they describe does not exist. A reader cannot tell what a fan sees.

## What Changes

- Rewritten so that each says what a fan sees and can do: the configuration check, overlays, the pulse on a
  confirmed action, the latest load of a screen, and the header and navigation bar that never move.
- The stage header's behaviour moves to `global/timetable-grid`.
- Removed: the route guard (the behaviour does not exist) and the token refresh
  (`stories/maintain-authenticated-session` already states it).
- No behaviour changes.

## Capabilities

### Modified Capabilities

- `components/infrastructure/fan/web/global/app-shell`
- `components/infrastructure/fan/web/global/timetable-grid`

## Impact

Test annotations and two test additions in `frontend`. No production code.
