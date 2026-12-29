## Why

On 2026-12-28 the fan app ended on its startup error screen (アプリを起動できませんでした) for about 75 seconds during a rollout, and PostHog holds no event of it. The app sends its error reports through the PostHog SDK, which it loads only after it has started, so an app that fails to start reports nothing. Such an outage is noticed only when a fan writes to us.

A fan who turned analytics off in Settings is silent in every case: none of their errors is reported, not even with the app running. A defect that only hits them stays unseen.

The cause of that outage is fixed (`keep-every-release-loadable`), and its `design.md` left the reporting to a change of its own: this one. It makes the next failed start, whatever its cause, arrive in PostHog and in `#alert-frontend-prod`.

## What Changes

- When the fan app shows its startup error screen, it sends one error report to PostHog: the error, the file that could not be loaded, the release and the screen's address. This covers the entry script (the script `index.html` names to start the app) that cannot be loaded and the bootstrap (the app's own start) that throws.
- **Error reports no longer stop when the fan turns analytics off**, for a failed start and for every other error (owner's decision, 2026-12-29). With analytics off a report carries no ID of the fan or the device, no steps before the error and no trace ID. The Privacy Policy and the description in Settings, which promise today that nothing is sent, say so in the same release.
- The other rules for error reports stay, and tokens are redacted in every one. The address of a failed start, and of every error with analytics off, loses its whole query: `artists` names the artists the fan picked. The report of a failed start carries a random ID used once, so it identifies nobody.
- A failure that the app's own reload repairs shows no error screen and sends no report.
- An entry script that is loaded but throws while it runs leaves a **blank page** today, in all four apps, and reports nothing (found while planning). It now shows the startup error screen, and the fan app reports it.
- The three alerts that already post new, reopened and spiking PostHog issues to `#alert-frontend-prod` cover the new reports, so no alert is added. The runbook gains the new reports and loses a statement that no longer holds ("Spiking is not alerted").

The admin console, the organizer console and the venue scanner do not report a failed start (owner's decision, 2026-12-29): no spec, notice or setting covers sending anything from them.

No analytics event is added: the report is PostHog's own `$exception`, which the fan app already sends, and no screen or fan action changes what is measured.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/app-shell`: a failed start is reported to the team, and an entry script that throws shows the static error page.
- `components/infrastructure/fan/web/global/error-banner`: every captured error is reported, with analytics off too, and what such a report may carry.
- `components/infrastructure/fan/web/global/analytics`: with analytics off, an error report is the one event still sent.
- `components/infrastructure/fan/web/global/legal-document`: the Privacy Policy says that error reports are sent with analytics off.
- `components/infrastructure/fan/web/route/settings`: the description of the analytics switch says the same.
- `components/infrastructure/admin/web/global/app-shell`: an entry script that throws shows the static error screen.
- `components/infrastructure/organizer/web/global/organizer-shell`: the same.
- `components/infrastructure/organizer/web/route/scanner`: the same.

## Impact

- **frontend**: `index.html` (Caddy template), the start guard and its build, `src/main.ts`, `AnalyticsService`, two texts in Japanese and English, tests. One release of the fan app and of the consoles.
- **cloud-provisioning**: `docs/runbooks/frontend-error-tracking.md` only. No `pulumi up`.
- **Start-up weight of the fan app**: 378.2 kB to 384.1 kB brotli in the prototype (budget 430 kB).
