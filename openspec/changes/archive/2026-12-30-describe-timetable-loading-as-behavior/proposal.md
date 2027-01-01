## Why

Nine requirements of `route/timetable` describe RPCs, a cache, a service, route fields and translation keys,
and some of what they describe does not exist. A reader cannot tell what a fan sees.

## What Changes

- Rewritten as what a fan sees: listing by date, tapping a card, a failed reload, how long loaded concerts
  are reused, journey statuses and the sheet's language.
- Removed: the stale-data warning, which does not exist.
- No behaviour changes.

## Capabilities

### Modified Capabilities

- `components/infrastructure/fan/web/route/timetable`

## Impact

Test annotations and a few added tests in `frontend`. No production code.
