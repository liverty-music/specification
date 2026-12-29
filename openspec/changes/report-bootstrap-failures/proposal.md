## Why

On 2026-12-28 the fan app ended on its startup error screen (アプリを起動できませんでした) for about 75 seconds during a rollout, and PostHog holds no event of it. The app sends its error reports through the PostHog SDK, which it loads only after it has started, so an app that fails to start reports nothing. Such an outage is noticed only when a fan writes to us.

The cause of that outage is fixed (`keep-every-release-loadable`), and its `design.md` left the reporting to a change of its own: this one. It makes the next failed start, whatever its cause, arrive in PostHog and in `#alert-frontend-prod`.

## What Changes

- When the fan app shows its startup error screen, it sends one error report to PostHog: the error, the file that could not be loaded, the release and the screen's address. This covers the entry script (the script `index.html` names to start the app) that cannot be loaded and the bootstrap (the app's own start) that throws.
- The report follows the rules the specs already set for error reports: nothing is sent when the fan turned analytics off in Settings, tokens are redacted, and the address loses its query except `artists`, `journey` and `from`. It carries a random ID used once, so it identifies nobody.
- A failure that the app's own reload repairs shows no error screen and sends no report.
- An entry script that is loaded but throws while it runs leaves a **blank page** today, in all four apps, and reports nothing (found while planning). It now shows the startup error screen, and the fan app reports it.
- The three alerts that already post new, reopened and spiking PostHog issues to `#alert-frontend-prod` cover the new reports, so no alert is added. The runbook gains the new reports and loses a statement that no longer holds ("Spiking is not alerted").

The admin console, the organizer console and the venue scanner fail to start in the same silent way, but no spec, notice or opt-out covers sending anything from them. They stay out of this change unless the owner decides otherwise (`design.md`, "Decision for the owner").

No analytics event is added: the report is PostHog's own `$exception`, which the fan app already sends, and no screen or fan action changes what is measured.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/app-shell`: a failed start is reported to the team, and an entry script that throws shows the static error page.
- `components/infrastructure/admin/web/global/app-shell`: an entry script that throws shows the static error screen.
- `components/infrastructure/organizer/web/global/organizer-shell`: the same.
- `components/infrastructure/organizer/web/route/scanner`: the same.

## Impact

- **frontend**: `index.html` (Caddy template), the start guard and its build, `src/main.ts`, tests. One release of the fan app and of the consoles.
- **cloud-provisioning**: `docs/runbooks/frontend-error-tracking.md` only. No `pulumi up`.
- **Start-up weight of the fan app**: 378.2 kB to 384.7 kB brotli in the prototype (budget 430 kB).
