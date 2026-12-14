## Why

Outside the Discovery bubbles, the fan app's moments of delight are few: a concert's details slide up as an ordinary bottom sheet, the notification bell never reacts, choosing a tab or raising a hype level gives no feedback beyond a colour change, and empty screens speak in a flat, explanatory voice. The owner reviewed proposals for these on 2026-12-14 and accepted five (explore pages in `~/.cache/fan-web-ui-explore/`), with the concert details opening full screen as Material 3 shows a card opening into its detail.

## What Changes

- Tapping a discovered concert's card on the Timetable opens the concert sheet full screen through a container transform: the card's box grows into the screen while the card's content fades out and the details fade in, and closing shrinks it back into the card. The sheet is no longer a bottom sheet anchored to the bottom edge; it closes with a close button in its top bar, Escape, a downward swipe or the browser's back.
- The notification bell swings when the unread count rises while the app is open, and its badge pops in.
- The selected navigation tab's icon hops once and switches from its outlined to its filled form.
- Raising a hype level flashes a burst of light in the artist's colour from the chosen dot.
- The empty screens of the Timetable, My Artists, Notifications and the Concerts view speak in the friend voice of `timetable.celebration`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/bottom-sheet`: a sheet may cover the whole screen and grow from the element it opens from.
- `components/infrastructure/fan/web/global/concert-sheet`: the concert sheet opens full screen from its card, on the Timetable, the Concerts view and Welcome's demo timetable, through a container transform, and closes back into it.
- `components/infrastructure/fan/web/route/welcome`: the out-of-date "Live Timetable Preview on Welcome Page" (read-only, an old data source and layout) is replaced by a requirement that matches the demo timetable, whose cards open the concert sheet.
- `components/infrastructure/fan/web/route/timetable`: the Timetable's concert sheet requirement no longer describes a sheet anchored to the bottom edge.
- `components/infrastructure/fan/web/global/page-header`: the bell swings when the unread count rises.
- `components/infrastructure/fan/web/global/bottom-nav-bar`: the selected tab's icon hops and fills.
- `components/infrastructure/fan/web/route/my-artists`: raising a hype level flashes the artist's colour.
- `components/infrastructure/fan/web/global/i18n`: the empty screens' copy is in the friend voice.
- `components/infrastructure/fan/web/global/celebration-overlay`: the "Follows but no concert yet" scenario points to the empty state's requirement instead of quoting its old text.

No entity, entity behaviour or usecase changes.

## Impact

- **frontend**: `bottom-sheet` gains a full-screen presentation, which `concert-sheet` uses with a top bar; the concert card gets a View Transition name while it opens; `notification-bell`, `bottom-nav-tab` (icon hop and filled icon set), the My Artists hype control and `src/locales/{ja,en}/translation.json` change.
- **Analytics**: no new event. Opening the sheet keeps its current events, the hype change keeps its event, and the bell, the tab and the copy are not fan actions of their own. Whether the container transform changes how often fans open a concert is visible in the existing sheet-open and hype events.
- Depends on `unify-fan-web-ui-with-m3`: it uses that change's View Transition service and reduced-motion source, and touches the same navigation tab, page header and concert sheet files, so its implementation starts after that change is released.
