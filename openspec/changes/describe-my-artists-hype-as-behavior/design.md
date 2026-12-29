## Context

Part of the series that rewrites fan web requirements as behaviour. No code changes.

- Release: Preview none. Tests only, no release.
- Approval before archive: not needed.
- Analytics: no event.

## Decisions

Platform choices that the removed requirements held, recorded here:

- The list is one `<fieldset>` around a table; each dot is a `<label>` around a visually hidden native radio
  (`hype-{artistId}` group), so keyboard and screen reader support come from the platform.
- The row has no business logic: it reports a pick with a bubbling `hype-changed` event and the page accepts
  or reverts it.
- Dots are 14 px (current) and 8 px on a 2 px line; glows are box shadows in the artist's colour; the pulse
  is a CSS animation that `prefers-reduced-motion` turns off.
