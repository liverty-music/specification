## Context

See proposal.md - Why. The approved visual reference for the Tickets screen and the equalizer is [mockups/tickets-prototype.html](mockups/tickets-prototype.html).

- Settings cards mix two row implementations: `list-item` (flex) and `settings-row` (subgrid of the card). Five stylesheets place parts by column number from outside the block that owns them, through three levels of `display: contents`. The switch-row visual baseline records the off-centre row as correct.
- `entity.v1.Notification` still carries `message` (`NotificationMessage`), a shape from when the message was stored.
- Each app's `main.ts` builds its startup error screen as an HTML string with inline styles, outside stylelint and untested.

## Goals / Non-Goals

**Goals:** one owner for the list row layout; checks that fail on a misaligned row; one renderer for notification text.

**Non-Goals:** changing push or email wording; changing the virtual ticket dialog; real-device text-scaling checks beyond Chrome emulation.

## Decisions

### One `list-row` composition

A composition in the composition layer owns the row layout with named areas `leading`, `headline`, `supporting`, `trailing`; the leading column is a fixed 24 px, and a value that does not fit wraps into `supporting`. Every Settings row and `list-item` use it; blocks keep only color, type and motion. The card grid, subgrid, `display: contents` hosts used for it and `settings-row.css` are deleted. Alternative: adding a trailing slot to `list-item` and nesting every row kind in it, rejected because the consent and status rows hold two controls or none and would need more slots than a composition needs.

A Storybook story renders the signed-in Settings page with every row kind and asserts positions (label x, vertical centres) as numbers, because a screenshot baseline accepts whatever is recorded first.

### Grid placement by named areas

`AGENTS.md` will state it and a new `cube/*` rule in `stylelint-plugin-cube-css` rejects numeric `grid-column`, `grid-row` and `grid-area`. All 22 stylesheets are converted in this change, so no suppression list is needed. Layouts are checked unchanged with the existing layout record comparison.

The general rule "a block does not place another block's parts" goes to the `cube-css` skill. cube.fyi gives layout to the composition layer but does not state this sentence; it is our rule.

### Notification proto and rendering

```
message NotificationBody {
  string headline = 1;   // required
  string detail = 2;     // may be empty
  string tour_title = 3; // may be empty when the concert has no series
}
message Notification {
  reserved 4; reserved "message";
  string title = 11;            // required
  NotificationBody body = 12;   // required
  string link = 13;             // required
}
```

`NotificationMessage` is deleted; the PR carries the breaking-change skip label. `subject` stays out of the API: no screen value needs it. The copy table in the backend entity is split into headline and detail; the push payload (`tag`, `data`) stays a backend type. Alternative: the frontend renders the text from `type` and `subject`, rejected because it duplicates about 20 sentences and the title-artist rule.

Screen values: card kind from `Notification.type`; title `title`; lines `body.headline`, `body.detail`, `body.tour_title`; time `create_time`; read state `read_time`; destination `link`.

### Tickets screen values

No new read. Cover `Series.cover_image.large`, performers `Concert.artists`, title the Series title, date `Concert.local_date`, times and venue as today, all from `ConcertService.Get`; ticket state and admit time from `TicketService.List`. Days left compare the venue's today (`todayAtVenue`) with the concert's date key. The saved offline list already holds these; an image that fails to load leaves the drawn stage.

Confetti uses the existing `confetti-burst` component. Off-screen motion stops through an IntersectionObserver toggling `animation-play-state`.

### Animation setting

A device-local preference stored through a storage adapter, like handedness. It is unset until the fan chooses; the effective value is the stored one, else the inverse of `prefers-reduced-motion`. The root element carries it as a data attribute, and only the equalizer and the stage key their loops on it. Every other reduced-motion rule stays as it is.

The equalizer animates `transform` only, on three periods (4.2 s, 3.4 s, 5 s) with small amplitudes, as in the mockup.

### One startup error screen

A shared module under `shared/ui/` builds the screen with DOM APIs and class names; its stylesheet is imported by each app's entry so the app's color tokens apply even when bootstrap fails. A test per app renders it and checks the contrast. The configuration loader distinguishes an aborted request from a parse failure.

## Risks / Trade-offs

- [An installed old web app reads `message`, which the new API no longer sends] → the backend is merged but not released until the frontend is ready, then both are released one after the other; the product has no users beyond the owner and one tester. If another change releases the backend first, the notification center shows empty cards until the frontend release.
- [Continuous motion costs battery] → `transform` and `opacity` only, one moving card, paused off screen, and a switch.
- [Converting 22 stylesheets may move something] → layout record comparison before and after.
