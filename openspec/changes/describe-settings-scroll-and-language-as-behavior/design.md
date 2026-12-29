## Context

Part of the series that rewrites fan web requirements as behaviour. No code changes.

- Release: Preview none. Annotations only, no release.
- Approval before archive: not needed.
- Analytics: no event.

## Decisions

Platform choices that the removed requirements held, recorded here:

- The title header belongs to the app shell; the Settings route has one `content` track with
  `min-block-size: 0` and its own scroll container, so the list scrolls instead of growing the track.
- The consent toggles bind to the observable consent state with no copy in the component.
- A failed language save (`ConnectError`) shows a snack and closes the sheet; any other error is rethrown
  with the sheet open. `busy-on-click` only logs that rejection, so it is not reported today.
