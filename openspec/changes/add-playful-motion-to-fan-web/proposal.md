## Why

Outside the Discovery bubbles, the fan app's moments of delight are few: the notification bell never reacts, choosing a tab or raising a hype level gives no feedback beyond a colour change, and empty screens speak in a flat, explanatory voice. The owner reviewed proposals for these on 2026-12-14 and accepted five (explore pages in `~/.cache/fan-web-ui-explore/`). One of the five, the concert sheet opening full screen from its card, was built, tried on a phone and withdrawn (design D1); the other four are this change. Checking them on a phone also showed that the Tickets and Timetable tabs move their content as they open, so the change fixes that too.

## What Changes

- The notification bell swings when the unread count rises while the app is open, and its badge pops in.
- The selected navigation tab's icon hops once and switches from its outlined to its filled form.
- Raising a hype level flashes a burst of light in the artist's colour from the chosen dot.
- The empty screens of the Timetable, My Artists, Notifications and the Concerts view speak in the friend voice of `timetable.celebration`.
- Opening the Tickets tab keeps the saved list in place while the live list is read, and the Timetable opens where the fan left it, its prompt card included.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/route/welcome`: the out-of-date "Live Timetable Preview on Welcome Page" (read-only, an old data source and layout) is replaced by a requirement that matches the demo timetable, whose cards open the concert sheet.
- `components/infrastructure/fan/web/route/timetable`: the Timetable opens where the fan left it, its prompt card included.
- `components/infrastructure/fan/web/route/tickets`: the saved list stays in place while the live list is read.
- `components/infrastructure/fan/web/global/page-header`: the bell swings when the unread count rises.
- `components/infrastructure/fan/web/global/bottom-nav-bar`: the selected tab's icon hops and fills.
- `components/infrastructure/fan/web/route/my-artists`: raising a hype level flashes the artist's colour.
- `components/infrastructure/fan/web/global/i18n`: the empty screens' copy is in the friend voice.
- `components/infrastructure/fan/web/global/celebration-overlay`: the "Follows but no concert yet" scenario points to the empty state's requirement instead of quoting its old text.

No entity, entity behaviour or usecase changes.

## Impact

- **frontend**: `notification-bell`, `bottom-nav-tab` (icon hop and filled icon set), the My Artists hype control, the Tickets route, the Timetable's scroll anchor and `src/locales/{ja,en}/translation.json` change. The concert sheet and `bottom-sheet` do not.
- **Analytics**: no new event. The hype change keeps its event, and the bell, the tab and the copy are not fan actions of their own.
- Depends on `unify-fan-web-ui-with-m3`: it uses that change's View Transition service and reduced-motion source, and touches the same navigation tab and page header files, so its implementation starts after that change is released.
