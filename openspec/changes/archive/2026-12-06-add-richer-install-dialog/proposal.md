## Why

When a fan installs the app from Chrome on Android, Chrome shows its small default install dialog, which says nothing about what the app does. The web app manifest has no screenshots and only an English one-line description, although it declares Japanese and its fans read Japanese. Chrome DevTools reports this on the prod manifest: "Richer PWA install UI won't be available on mobile. Add at least one screenshot for which form_factor isn't set or set to a value other than wide." With screenshots and a description, Chrome shows an app-store-like install dialog instead ([Richer install UI](https://web.dev/articles/web-apps/richer-install-ui)), so the fan sees what installing gives them at the moment they decide.

## What Changes

- The fan web app manifest gets a Japanese `description` that says what installing gives the fan: open it from the home screen in one tap and have new shows found for them.
- The manifest gets three phone-sized (`narrow`) screenshots, in this order: Discovery, Timetable and Notifications, each with a Japanese label. No `wide` (desktop) screenshots: the fan app is phone-first.
- Discovery shows the field of artists prod lists to a first visit (up to 50, without the production checks' test artist); Timetable and Notifications show the welcome preview's artists and their real upcoming shows. All as prod lists them when the screenshots are taken, never a real fan's data. They are produced by a repeatable command, run by hand when they need refreshing.
- The HTML `meta description` is unchanged: it introduces the site in search results, while the manifest description speaks to someone deciding to install.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/app-shell`: adds a requirement for the manifest's install description and screenshots, which Chrome shows in its install dialog.

## Impact

- Frontend only: no backend, proto or infrastructure change.
- `frontend/public/manifest.webmanifest` gains `description` (replaced) and `screenshots`.
- New PNG assets under `frontend/public/` (three images, about 824 × 1830 px each).
- A screenshot command in the frontend's Playwright setup that reads the preview artists' shows from the prod public API (read-only, no sign-in) and renders the three screens against mocked RPCs.
- The richer dialog appears only in Chrome (Android, and desktop when `wide` screenshots exist); Safari on iOS ignores these members, so iOS behaviour is unchanged.
