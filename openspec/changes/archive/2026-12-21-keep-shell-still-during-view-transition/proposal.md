## Why

On Chrome for Android (a browser tab, not the installed app), switching to the Timetable tab makes the navigation bar jump up and down for a moment. It was fixed in frontend#1337 and has come back. The existing "Document root is a non-scrolling frame" requirement already forbids it, but nothing checks the document while a screen change runs, so the fix could not be seen to fail.

Measured on a Pixel 11 (Chrome tab): while a screen change runs, the document gets 141 px of scroll range, because the browser's snapshot area includes the address bar and is taller than the visible viewport. The Timetable restores the fan's place with `scrollIntoView`, which also scrolls the document (up to 115 px), and the whole app shell moves with it. The range disappears when the change ends, and it never appears in an installed app or in desktop emulation, which is why no test saw it.

## What Changes

- The app shell no longer depends on the document's scroll range: it is placed with `position: fixed` and keeps its `100dvh` height, so scrolling the document is expected not to move it (measured on a device with the `inset: 0` form of the same change; the `100dvh` form is measured in task 1.4).
- The Timetable restores and jumps to a place by scrolling its own scroll container, not by `scrollIntoView`, which scrolls every ancestor.
- The "Document root is a non-scrolling frame" requirement gets a scenario for a screen change in a browser tab whose snapshot area is taller than the viewport.
- A regression test reproduces that extra scroll range on desktop Chromium and fails without the fix.

No other `scrollIntoView` or `focus()` call runs during a screen change (checked across `src`), so there is no second instance to fix; the fixed shell covers any that appear later.

No analytics event is needed: no screen or fan action is added.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/app-shell`: "Document root is a non-scrolling frame" gains a scenario: a screen change does not scroll the document or move the navigation bar and header, even when the browser's snapshot area is taller than the viewport.

## Impact

- `frontend`: `src/app-shell.css`, `src/components/timetable-grid/timetable-grid.ts`, a new e2e spec; the existing stories of the two components are re-run, not changed. Released directly to production as a bug fix.
- No proto, backend or cloud-provisioning change.
- The Android check in a Chrome tab needs the owner's Pixel; the agent's USB check does not carry over to later sessions.
