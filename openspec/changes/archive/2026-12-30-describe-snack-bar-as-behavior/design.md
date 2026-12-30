## Context

Part of the series that rewrites fan web requirements as behaviour.

- Release: Preview none. No visible change; the code ships with the next release.
- Approval before archive: not needed.
- Analytics: no event.

## Decisions

Platform choices that the removed requirements held, recorded here:

- `<snack-bar>` shows each snack as its own `popover="manual"` element with `role="status"`; entry uses
  `@starting-style`, exit `display` and `overlay` with `allow-discrete`, so it stays in the top layer until gone.
- The update offer is published from `registerSW`'s `onNeedRefresh`; `updateSW(true)` sends `SKIP_WAITING` and
  `virtual:pwa-register` reloads once. The app adds no `controllerchange` listener, so no reload rule is tested
  here.
- A failed read is thrown to the caller, never returned as an empty result; what a fan sees then is stated by
  "A screen that fails to load shows one page error" (global/ui-primitives).

The close button: `closeLabel` is optional with no default and the button exists only with it, so a button
without a name, or a name in one language only, cannot be written.

## Where the removed text and the app differ

The new requirements state what the app does.

- The update offer was to wait for the fan's first interaction, and before it the new version was to be applied
  without asking (`global/service-worker`). frontend removed that on purpose (64435c74): every update is
  started by the fan.
- A warning snack was to be a gradient. It is one flat amber.
- A failed change was to show an error snack. My Artists shows an info snack for unfollow and hype.
- "Snacks appear one at a time" called an undo 10 seconds; the My Artists undo stays 5.
