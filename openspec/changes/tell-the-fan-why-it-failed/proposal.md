## Why

When something fails, the fan app tells the fan to try again but seldom why, and it does so in six different ways: a page error with its own copy on each screen, snacks in three colours, a card at the top of every screen and a bottom sheet about an "accident during the show". A fan without a connection reads the same words as a fan whose account was deleted. Before the public launch, each failure has to say its reason and the next step, in one way.

## What Changes

- Each failure has one cause (no connection, too many actions, no answer, a fault of the service, an account that cannot be used, an expired sign-in), and one table holds the copy and the button of each cause. The load-failure copy each screen had is removed.
- Three rules say where a failure appears: a page error in the place of what could not be read; a failed action undone and told beside the button or in a snack, with its reason; nothing at all for an error nobody expected.
- **BREAKING** (for the fan): the error banner (⚡️ライブ中にアクシデント発生⚡️, with its report email) and the account notice at the top of every screen are removed. Errors are still reported to the team by themselves.
- The page error gets an illustration for each cause, a layout for a part of a screen, and a retry that keeps its place. It reads again by itself once when the connection returns.
- Error snacks take Material 3's snackbar colours with a red icon, instead of two gradients close to the brand's.
- Settings no longer says 未設定 for values it could not read.
- Welcome says that the sign-in expired, instead of appearing without a reason.
- An account that cannot be used offers the support address as a link that opens the mail app.

Copy that only payments, the lottery or official resale use does not change, and neither do the organizer and admin consoles.

No new analytics event is needed: `account.load_failed` and the error reports already count these failures, and a retry is a plain read.

## Capabilities

### New Capabilities

- `components/infrastructure/fan/web/global/error-report`: what the team receives about an error the app did not expect. Its requirements come from `global/error-banner`, without the Error ID that linked a report email to it.

### Modified Capabilities

- `components/infrastructure/fan/web/global/error-messages`: the three rules, the causes and their copy, the User that cannot be loaded, the expired sign-in, a screen that cannot be opened.
- `components/infrastructure/fan/web/global/error-banner`: removed.
- `components/infrastructure/fan/web/global/account-load-notice`: removed.
- `components/infrastructure/fan/web/global/ui-primitives`: the page error's look, its small form, trying again, its motion.
- `components/infrastructure/fan/web/global/snack-bar`: the error snack.
- `components/infrastructure/fan/web/global/design-tokens`: the inverse surface roles.
- `components/infrastructure/fan/web/global/timetable-grid`: the page error in place of a message with a "Retry" button.
- `components/infrastructure/fan/web/global/app-shell`: the 404 page, and overlays without the error banner.
- `components/infrastructure/fan/web/global/analytics`: `account.load_failed`, and the links to the error report.
- `components/infrastructure/fan/web/global/email-verification-sheet`: the reason and the label of its retry.
- `components/infrastructure/fan/web/route/discovery`: error snacks instead of warning snacks.
- `components/infrastructure/fan/web/global/concert-sheet`, `components/infrastructure/fan/web/global/share-preview`, `components/infrastructure/fan/web/global/i18n` and `components/infrastructure/fan/web/route/settings`: a failed save in a sheet is told in the sheet, beside what was pressed.
- `components/infrastructure/fan/web/route/delete-account`: a failed deletion is told with its reason, and only the fan starts it again.

## Impact

- `frontend`: the page error, the snack bar, about 40 places that publish a failure, 18 templates with a page error, the app shell, Settings, Timetable, My Artists, Welcome, and the Japanese and English catalogs.
- `specification`: the delta above, and `docs/analytics/event-catalog.md`, which names the spec of `account.load_failed`.
- No API, database or infrastructure change.
