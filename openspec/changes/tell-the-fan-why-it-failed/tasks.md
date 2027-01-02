Each code task lands its tests, one per scenario of the specs it names, marked with the scenario, and a story for each new visual state. Specs without a path are in `components/infrastructure/fan/web/`.

## 1. specification: the event catalog

- [x] 1.1 Point `account.load_failed` in `docs/analytics/event-catalog.md` at `global/analytics` "A failed account load is reported once per session". Verify that every reference to `global/account-load-notice` is gone from `docs/`.

## 2. frontend: the cause, the copy and the page error (global/error-messages, global/ui-primitives)

- [x] 2.1 `failureCause` and the table of copy in Japanese and English (design decisions 1 and 2). Verify with one unit test per scenario of "The cause of a failure".
- [x] 2.2 `<page-error>` with the causes, the illustrations, the small form, the retry, the return of the connection and the fades (decision 3). Verify with one story per cause and form at 360 px and 1280 px, and with Playwright for the retry and the return of the connection.
- [x] 2.3 Move the 18 templates to it and remove their load-failure copy. Verify in a local build with Playwright that Timetable, My Artists, Tickets and a Concert page show the right cause for no connection, no answer and Internal.

## 3. frontend: failed actions (global/snack-bar, global/design-tokens, route/discovery, route/settings, global/email-verification-sheet, global/concert-sheet, global/share-preview, global/i18n)

- [x] 3.1 The inverse roles and the error snack with two lines. Verify the contrast of every scenario in a story.
- [x] 3.2 A snack that stays gives way to every other one, also when two of them wait. Verify with a unit test that fails while only one can step aside.
- [x] 3.3 `IFailureSnack` and `<failure-note>`, used by every failed action of the fan app (decision 4). Verify with the test that finds a failure snack published elsewhere, and with one Playwright test of a change that is put back.

## 4. frontend: the account and the session (global/error-messages)

- [x] 4.1 Timetable, My Artists and Settings while the User cannot be loaded (decision 6), and the removal of `<account-load-notice>`. Verify with one Playwright test per scenario in a local build.
- [x] 4.2 The expired sign-in (decision 7). Verify with Playwright for an expiry while the app is open and at its start.

## 5. frontend: errors nobody expected (global/error-report, global/app-shell)

- [x] 5.1 Remove the error banner and its report email, keep the report (decision 5), and tell a screen that cannot be opened in a snack, or, when it is the first one, in a page error in its place. Verify with one test per scenario, and search the frontend for what is left of the banner, the Error ID and the notice.

## 6. frontend: release

- [x] 6.1 Publish the release. Verify that the rollout is complete.
- [x] 6.2 In production, in Chrome at 390 px: open My Artists, Timetable and Settings without a connection and with a blocked server, change a hype level without a connection, and let the connection return. Verify the copy, the put-back value and the automatic read, and take the screenshots for the owner.
- [x] 6.3 Settings tells a User that cannot be loaded once, in the Account section (decision 6). Verify with the Playwright test of the scenario "Settings", and in production after the release.
- [x] 6.4 The owner looks at the screenshots, and taps the support address on an Android phone: the mail app opens with the address and the subject filled in.
