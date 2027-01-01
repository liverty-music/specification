## Context

The last but one of the series that rewrites fan web requirements as behaviour; `global/error-banner` waits for
`prepare-fan-web-for-public-launch`.

- Release: Preview none. The hero fix releases directly.
- Approval before archive: not needed.
- Analytics: no event.

## Decisions

- Grid: the shell is a fixed grid of `header`, `viewport`, `dock`, `nav` with rows `auto minmax(0, 1fr) auto
  auto` and `100dvh`; the bar is never `position: fixed`, `absolute` or a popover, and no screen compensates for
  its height.
- A menu-tab route does not assign cached render state in `loading()`; it reflects it from the component
  lifecycle, bounded by what is visible.
- The service worker is registered with vite-plugin-pwa's client (`registerType: 'prompt'`), in production only,
  and renews the push subscription on `pushsubscriptionchange` with the VAPID key from `/config.json`.
- The Discovery field has one app-lifetime store; no second SWR snapshot of `ListTop`.
- The country comes from the IANA time zone through a static table; without `Intl` it is empty.

## Where the removed text and the app differ

- The Concerts view never invalidates: an area and period loaded earlier in the visit is shown from memory.
- After 15 minutes Discovery reloads the whole field, which the old text forbade on re-entry.
- Discovery assigns its kept field from `loading()`, against the menu-tab rule.
- A failed renewal unregisters nothing; the backend drops a subscription the push service answers 404 or 410.
- The shell grid's rows and position differ from the old text.
