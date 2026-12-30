## Context

Part of the series that rewrites fan web requirements as behaviour. No code changes.

- Release: Preview none. Tests only, no release.
- Approval before archive: not needed.
- Analytics: no event.

## Decisions

Platform choices that the removed requirements held, recorded here:

- `ConcertService.ListFollowed` is one call, cached in memory (`staleTime` 24 h, served stale while it
  revalidates) and lost on restart. A successful follow, unfollow or signed-in `SetHype`, a home change and a
  sign-out invalidate it. `FollowService.List` is called on every load for the hype levels.
- One map (`entities/ticket-journey.ts`) holds each status's label key, icon and hue token. An icon without a
  visible label is `role="img"` with the label as its name.
- Sheet text comes from translation keys; no text is written into the templates.

The removed sheet copy requirement said an unknown open time is shown as `—`. The sheet leaves the open time
out (`concert-details.html`), so the new requirement states that.
