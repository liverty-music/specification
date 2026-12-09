## Why

Settings rows in the fan app are misaligned (seven measured breakages), long text and the notification center are hard to read, and the Tickets screen, which should be the most exciting place in the app, is plain. The startup error screen of the fan app and the venue scanner prints near-black text on a dark background.

## What Changes

- Settings: every row uses one row layout; labels line up, one-line rows are centred, descriptions span the card, and larger text neither splits words nor cuts values off.
- Long text: full card width, one topic per paragraph, parallel conditions as a list, never faded.
- Notification center: one card per notification with an icon and color per kind, the headline first, then date and venue, then the tour title.
- **BREAKING** (API): `Notification.message` is replaced by `title`, `body` (headline, detail, tour_title) and `link`; `NotificationMessage` is removed. The pushed text does not change.
- Tickets screen: each event is shown as a stage with a countdown, confetti on the day, a stamp after entry, new wording, and a new invitation when there are no tickets.
- Action menu: the equalizer sways gently while collapsed.
- Settings gains an Animation switch for the two continuous animations.
- Startup error screens of the fan app, admin console, organizer console and venue scanner: one shared screen in each app's colors, in Japanese, with a reload button; a configuration timeout is reported as a timeout.
- CSS rule: grid placement uses named areas, enforced by lint; the 22 stylesheets that place by number are converted.
- Tooling: the `cube-css` skill gains one rule and the five `pannpers-plugins` plugins that were never installed are installed.

## Capabilities

### New Capabilities

- `components/infrastructure/admin/web/global/app-shell`: what the admin console shows when it cannot start.

### Modified Capabilities

- `components/entity/notification`: the rendered message is a title and a three-part body; the pushed body joins them.
- `components/adapter/fan/api/rpc/notification`: List returns the parts of the message.
- `components/infrastructure/fan/web/route/notifications`: cards, kinds, read state.
- `components/infrastructure/fan/web/route/settings`: one row layout, larger text, Animation switch.
- `components/infrastructure/fan/web/route/tickets`: stage, countdown, motion, wording, empty state.
- `components/infrastructure/fan/web/global/design-tokens`: long text rules; reduced motion and the Animation setting.
- `components/infrastructure/fan/web/global/ui-primitives`: the list item keeps the leading place and never cuts a value off.
- `components/infrastructure/fan/web/global/bottom-nav-bar`: labels at larger text.
- `components/infrastructure/fan/web/global/action-menu`: the idle equalizer moves.
- `components/infrastructure/fan/web/global/app-shell`: the startup error screen.
- `components/infrastructure/organizer/web/global/organizer-shell`: the startup error screen.
- `components/infrastructure/organizer/web/route/scanner`: the startup error screen.

`components/usecase/notification/list` and `deliver` are unchanged: they render the message as the entity defines it.

## Impact

- specification: `entity/v1/notification.proto` and a release.
- backend: notification rendering and the RPC mapper. No migration; the message is not stored.
- frontend: Settings, list rows, notification center, Tickets, action menu, boot code of four apps, stylelint plugin, 22 stylesheets, `AGENTS.md`.
- pannpers/claude-plugins and pannpers/dotfiles: the skill rule and the plugin settings.
