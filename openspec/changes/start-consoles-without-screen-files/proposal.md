## Why

The admin console, the organizer console and the venue scanner can fail to start because one screen's file cannot be loaded. The person then sees the error screen "アプリを起動できませんでした", even when the screen they opened is a different one.

Each of the three apps keeps its screens in files of their own, apart from its **start-up script** (the script the app's page names and runs to start). All of those files are still asked for when the app starts, so the split saves no download and each file is one more thing that can stop the start. The fan app had the same fault until frontend v1.210.4 (change `reveal-service-name-on-welcome`).

Reproduced on the production build of frontend `627b948c` (2026-12-24):

- **Admin console and organizer console:** with the file of any screen they do not show refused, both show the error screen.
- **Venue scanner:** it has one screen, in a file of its own. With that file refused once, it shows the error screen at once. Its spec already says it reloads once first, so this breaks a requirement it has today.

## What Changes

- In the admin console, the organizer console and the venue scanner, every screen becomes part of the start-up script. No screen has a file of its own.
- A console that is already open keeps opening its screens after a release removes the previous release's files.
- When the start-up script itself cannot be loaded, the behaviour stays as it is: the app reloads once, then shows the error screen.
- The fan app is unchanged. It keeps a file per screen, because its start-up code has a size budget.
- No analytics event: no screen or action changes, and these three apps send no product analytics.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/admin/web/global/app-shell`: every screen of the admin console is part of its start-up script.
- `components/infrastructure/organizer/web/global/organizer-shell`: the same for the organizer console.
- `components/infrastructure/organizer/web/route/scanner`: the venue scanner shows its screen with the start-up script alone.

## Impact

- `frontend`: the route tables in `admin/admin-shell/admin-shell.ts`, `organizer/organizer-shell/organizer-shell.ts`, `organizer/event/event-route.ts` and `reception/reception-shell/reception-shell.ts`, and a new Playwright spec in `e2e/prod-build/`. One frontend release delivers the change to `admin-console-web`, `organizer-console-web` and `reception-web`.
- No change to proto, backend, database or cloud-provisioning.
