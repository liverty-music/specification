## Context

This design says how the admin console, the organizer console and the venue scanner stop depending on a file per screen. Why, and how the fault was reproduced: proposal.md. The **start-up script** is the script an app's page names and runs to start.

The state on frontend `627b948c`:

- Each app has a **route table** that lists its screens. The tables of the two consoles and of the venue scanner, and the nested table of the event page (its Sales and Reception tabs and the sale editors, in `event-route.ts`), declare each screen as `component: import('…')`. That call asks for the screen's file as soon as the table is read, and the router waits for all files of a table before it shows any screen of it.
- Measured on the production build (brotli, 2026-12-24):

  | app | scripts asked for at the start today | with every screen in the start-up script |
  |---|---|---|
  | admin console | 17 files, 176 kB | 1 file, 161 kB |
  | organizer console | 23 files, 256 kB | 1 file, 233 kB |

- `public/start-guard.js`, loaded by all four apps, reloads the page once and then shows the error screen when the start-up script, or a file it imports statically, cannot be loaded.
- The consoles and the venue scanner register no service worker.

No screen changes, no value on a screen changes, and nothing is written.

## Goals / Non-Goals

**Goals:**

- No screen of the three apps has a file of its own.
- A later change that splits a screen into its own file again fails a test.

**Non-Goals:**

- The fan app. It keeps a file per screen.
- A faster start for the consoles. They ask for no more than they do today.

## Decisions

### 1. Every screen is imported statically

Each route table names the component class (`component: UsersRoute`) instead of an `import()` call, in `admin-shell.ts`, `organizer-shell.ts`, `event-route.ts` and `reception-shell.ts`. No screen file is left that can fail, so there is no new reload rule and nothing to fetch ahead. The one file the start needs is the start-up script, which `start-guard.js` already covers.

*Alternative: import each screen when it is first opened, as the fan app does (frontend pull request 1372).* The others would be fetched after the first screen, and the app would reload once when the opened screen's file cannot be loaded.

- It needs the fan app's route loader, its reload rule and the record of the last reload moved to `shared/`, both console shells to start the fetching ahead, and new requirements for a screen whose file is gone after the start.
- It would cut the first visit by at most about 75 kB (admin console) and 50 kB (organizer console), which the app then fetches anyway.
- Each screen would still be a file that can fail.

The fan app needs this because its start-up code has a budget of 430 kB and its visitors arrive on slow networks. The consoles have no such budget, and only Liverty Music staff and Organizer members open them.

*Alternative: keep a file per screen and only stop the router from waiting.* Aurelia 2.0.0-rc.2 has no option for that, so it needs the same route loader as the alternative above.

### 2. The tests refuse script files

`e2e/prod-build/missing-console-chunk.spec.ts` runs on the production build, the only build with these files (CI job `prod-build`). It has one kind of test per scenario:

- **No other script can be loaded.** The test reads the start-up script's address from the page's HTML, answers 404 for every other script under `/assets/`, and opens each screen's address.
- **A release replaces the files while the console is open.** The test opens one screen, then answers 404 for every script under `/assets/`, opens another screen through a link of the open console, and asserts that the screen is shown and the page was not loaded again. This holds today and would stop holding if a screen were fetched only when first opened.

The tests name no screen file, so they also fail when a later change splits any screen or module the start needs into another file.

A module that no screen needs in order to be shown, such as the QR decoder worker of the venue scanner, may stay in its own file: the test passes because the app asks for it only when it is used.

**Measured while implementing (2026-12-24).** Against the unchanged route tables all 17 "No other script can be loaded" tests failed and the 2 "A release replaces the files" tests passed, so the latter guard behaviour that already holds. With the static imports the 19 tests pass, `dist/assets/admin/` and `dist/assets/organizer/` each hold one script, and the only other script of the venue scanner's build is the QR decoder worker. One unit test (`scanner-route.spec.ts`) read the route table's source text and now expects `component: ScannerRoute`.

**Production before the release (2026-12-24, v1.210.5).** With every script under `/assets/` but the start-up script answered 404, all three hosts showed "アプリを起動できませんでした" on the first load, without a reload (16 scripts refused on the admin console, 19 on the organizer console, 1 on the venue scanner).

**Production after the release (2026-12-24, v1.210.6, frontend pull request 1375 at `3d9fb892`).** `admin-console-web`, `organizer-console-web` and `reception-web` ran v1.210.6, and the same check asked for no other script under `/assets/` on any host: the admin console reached the sign-in page, the organizer console showed find-organizer, the venue scanner showed its screen (the message for an unusable link, as the address carried no link token), and none showed the error screen.

### 3. How it ships

- **Preview: no.** Only `fan-web` and `fan-api` have a preview, and this change alters neither.
- **Approval before archive: not needed.** No UI changes, no stored data is rewritten, and no payment, sign-in or authorization code changes.

## Risks / Trade-offs

- [A change to one screen makes the browser download all screens again] → the consoles download every screen at the start today too, and no service worker keeps them.
- [A console grows until its one script is slow to load] → importing screens when first opened can be added then; the requirement and the test of decision 2 change with it, on purpose.

## Migration Plan

1. Merge the frontend change and publish a frontend release. It pins `admin-console-web`, `organizer-console-web` and `reception-web`, and also `fan-web`, whose code does not change.
2. Check the three production hosts with every script but the start-up script refused.
3. To go back: revert the pin bump (cloud-provisioning `docs/runbooks/prod-image-tag-pinning.md`). No data is involved.
