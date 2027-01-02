Each code task lands its tests, one per scenario of the specs it names, marked with the scenario.

## 1. specification: the analytics event

- [x] 1.1 Add `account.load_failed` with the properties of design decision 6 to `docs/analytics/event-catalog.md` as dormant. Verify that the catalog check of CI passes.

## 2. frontend: reproduce first

- [x] 2.1 Write a failing Playwright test for each of: tickets left after a rejected session at the start, a guest's follow lost between two tabs, a consent purpose turned on again by an older tab, notifications subscribed again after turning them off. Quote the failures in the pull request and correct design.md where the code behaves differently than read.

## 3. frontend: end of a session (stories/maintain-authenticated-session)

- [x] 3.1 `endSession` for all five ends, keeping the new session at an account switch, with every store of design decision 1 subscribed before the session is restored. Verify with one test per scenario and with a test that lists every key and database the app writes and fails for one that is neither cleared nor named as staying.
- [x] 3.2 The other tabs (decision 2). Verify "Sign-out in another tab" and "Another account in another tab" with Playwright in two pages of one browser context.

## 4. frontend: push (components/infrastructure/fan/web/global/app-shell, components/infrastructure/fan/web/route/settings)

- [x] 4.1 `PushService.end()` in `endSession`, recovery only with a loaded User, and the choice to stay off. Verify with one test per scenario and by running the flow sign-in, sign-out, sign-in with Playwright in a local build.

## 5. frontend: several tabs (stories/merge-guest-data-on-signup, components/infrastructure/fan/web/route/settings)

- [x] 5.1 Guest follows and consent read before each write and follow the `storage` event. Verify with one test per scenario; the tests of 2.1 pass.

## 6. frontend: the account (components/infrastructure/fan/web/global/account-load-notice, stories/merge-guest-data-on-signup)

- [x] 6.1 Move identification, merge, language and the end of onboarding to the first load of the User. Verify with one test per scenario and with the existing E2E test of `merge-guest-data-on-signup`.
- [x] 6.2 The notice, in Japanese and English, and its event. Verify with one component test per scenario, a Storybook story per state, and with Playwright in a local build whose server refuses the first two calls.
- [x] 6.3 Mark `account.load_failed` as live in the event catalog once the release sends it.
- [x] 6.4 The official site button through `sanitizeUrl`, which the admin console uses already (components/infrastructure/fan/web/global/concert-sheet). Verify with one component test per scenario, and search the fan app for other links whose address comes from the API.

- [x] 6.5 The Timetable reads its concerts again when a merge of guest follows ends, and the screen after a successful try of the notice (components/infrastructure/fan/web/route/timetable, components/infrastructure/fan/web/global/account-load-notice). Found when the implementation was compared with the specs. Verify with Playwright in a local build whose Follow answers come after the concerts, failing without the fix.

## 7. frontend: release

- [x] 7.1 Publish the release. Verify that the rollout is complete.
- [x] 7.2 In production with a test account in Chrome: sign in with notifications on, sign out, and verify read-only in the database that the account's push subscription is gone; sign in again and verify that there is a new one without a prompt; turn notifications off, reload, and verify that there is none. Verify that the Tickets screen works and that the error reports show no new error of this release. If a step fails, roll back to the previous release first.
