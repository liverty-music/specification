## Context

Part of the series that rewrites fan web requirements as behaviour.

- Release: Preview none. The three fixes release with the next frontend release.
- Approval before archive: not needed.
- Analytics: no event.

## Decisions

Platform choices that the removed requirements held, recorded here (`components/bottom-sheet`):

- A `<dialog popover="manual">`, not `showModal()`, so the sheet is in the top layer without a modal's blocking
  and Stripe's 3-D Secure window can appear above it (`open` is set for Stripe.js). The component therefore
  applies `inert` to the siblings up to `body` (except `data-over-sheets`), traps focus and handles Escape.
- Closing is the dismiss scroll to a full-screen zone above the body; `hidePopover()` follows when the sheet is
  off screen. A swipe is detected by an `IntersectionObserver` on the body, only after the fan has touched the
  sheet, so the browser's own re-snap cannot close it. No scroll ratio decides a dismiss.
- The sheet opens through an `initial-snap` keyframe, not `scroll-initial-target` (not Baseline), and enters by
  a slide clipped by `sheet-surface`. `contain: layout` on the body keeps Chromium from offsetting the scroll
  area when content changes. `.scroll-area` is `100svh` high.
- One `CloseWatcher` serves the sheet on top; `owns-history` sheets use their own `popstate` entry. The sheet
  pushes no history itself. `sheet-closed` reports a fan's dismiss, `sheet-hidden` the end of a close the
  screen asked for.
- The backdrop follows the scroll with `animation-timeline` where supported, else fades.
- Top-layer elements take the `on-surface` colour from a `:where([popover], dialog)` rule.
- Filter chip lists are `ul` elements named by their headings, without `role="group"`.

## The fixes

- A non-dismissable sheet has no dismiss snap point, but the scroll range above it remains, and the observer
  closed it mid-swipe. The observer now ignores a sheet that must be answered.
- A closing sheet stays in the top layer until it is off screen and took the taps. It now takes no pointer
  events from the moment it starts to close. The earlier test called `click()`, which skips hit testing.
- A sheet that must be answered had no dismiss snap point, so a close asked by its screen snapped back and the
  sheet stayed for 1.5 s. The snap point is back while the sheet closes.

Because taps now reach the page, one of them can ask for the closing sheet again. The first `pointerdown` on
the page ends the close, so the parent's state is closed before the click arrives; an `open` asked while a close
is under way drops that close. A sheet that becomes dismissable is measured again.

## Where the removed text and the app differ

The concert sheet has no 100 px drag (it closes as every sheet does), and the filter sheet opens with the
applied filter, not with every followed artist chosen.
