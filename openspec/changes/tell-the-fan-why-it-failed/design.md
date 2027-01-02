## Context

See proposal.md for the motivation. The owner approved the design on 2027-01-02 on a page with a working sample of each state.

What the frontend does today (read at `58d50516`):

- `<page-error>` takes a heading and a message that each route translates itself; 18 templates use it, with seven labels for the same retry.
- `ErrorBoundaryService.captureError` both reports an error and opens `<error-banner>`. Since 2026-12-11 seven errors opened it in production, each of them the browser's `ResizeObserver loop completed with undelivered notifications`, which changes nothing on the screen.
- `UserStore.loadFailure` holds why the User could not be loaded. Only `<account-load-notice>` reads it: Timetable and My Artists show their own error below it, and Settings shows 未設定.
- A forced re-authentication (`connect-error-router.ts`) opens `/welcome` and says nothing.

Measured in Chromium: a request without an answer rejects with `TypeError: Failed to fetch`, which Connect turns into `Code.Unknown` with that error as its cause. It is the same with and without a connection; only `navigator.onLine` differs.

## Goals / Non-Goals

**Goals:** one place that decides the cause, one that holds the copy, one component for what could not be read, one function for a failed action.

**Non-Goals:**

- The copy of payments, the lottery and official resale, which says what happened to the money.
- The organizer and admin consoles. Neither console published a `warning` snack, so the shared snack bar drops that severity.
- A list of the screens that work offline.

## Decisions

### 1. The cause is a pure function of the error

`failureCause(err, onLine)` in `src/failure/` returns `offline`, `tooMany`, `noAnswer` or `service`. A `ConnectError` whose cause is a `TypeError`, or that is `DeadlineExceeded`, got no answer. MDN says of `navigator.onLine` that it "is inherently unreliable" and should only give hints, so it chooses between two texts and nothing else. `accountTaken` and `accountRemoved` come from `UserStore.loadFailure`, whose kind already tells the two codes of `User.Create` apart. Unavailable is `service`: the server, or the load balancer in front of it, answered.

A failed dynamic import of a route is also a request without an answer, and gets the same two causes.

Alternative: ask the server with a small request before choosing the text. It adds a wait to each failure, and can itself fail for another reason.

### 2. One table of copy

`failure.<cause>.title|body` in the two catalogs, and `failure.retry`. The title doubles as the reason of a failed action, except for `service`, whose title speaks of showing content: `failure.service.reason` holds its line. This one line is not on the page the owner approved.

### 3. `<page-error>` takes the cause

Its bindables become `cause`, `retry-action`, `part` (the small form) and, for a screen that reports something other than a read (the sign-in callback, the passkey callback, the deletion of an account), `heading` and `message`, which replace the copy. It keeps the promise of `retry-action`: busy while it runs, and the time line when it ends with the error still there. Each screen's view-model keeps the error it caught, instead of a boolean, and hands over its cause.

While the fan tries again, the view-model must not fall back to its skeleton, or the reason would vanish. A screen therefore sets its loading state only when it has no error to show.

The component listens to `online` while it shows `offline` or `noAnswer`, and calls `retry-action` once per appearance.

Illustrations are five inline SVG drawings, one per cause, with one staff pass for both accounts that cannot be used, in a folder of their own, drawn with `currentColor` and tokens, so that they need no request: the failure they explain may be that requests fail. The one-sentence-per-line layout comes from the copy: a line break in the catalog's string, kept by `white-space: pre-line`, and `word-break: auto-phrase` keeps Japanese phrases whole.

### 4. `IFailureSnack.show(whatKey, err, options?)`

It publishes an `error` snack with the two lines. All fan-side failure snacks go through it; a unit test fails when a file of `src/` outside it publishes a `Snack` with the severity `error`. The snack gains a second line (`detail`), which counts for the display time (`global/snack-bar`, "A snack's display time follows the Material 3 snackbar durations").

Inside a sheet or a form, `<failure-note>` shows the same two lines beside the button, with `role="alert"`. The home area choices hold their own, so every caller that saves a home area only has to reject.

A failure the browser throws as a `DOMException` (the share sheet, the notification prompt) was refused by the device: no request was made and none of the causes explains it, so it has the first line alone.

### 5. Reporting without showing

`ErrorBoundaryService` becomes `ErrorReporter`: it captures, keeps the steps and reports. The Error ID goes: its only use was to match a report email. `error_id` leaves the exception's properties; PostHog gives each exception its own id.

A navigation that fails is told by the shell (`au:router:navigation-error`), which reports it in every case. With a screen on display it shows the snack, and the router puts that screen back. With none, at the start of the app, it shows `<page-error>` in the viewport's place, and trying again reloads the document: that also fetches the code of a newer release when the old one is gone.

### 6. The User

`<account-error>` shows the page error of `UserStore.loadFailure`: it knows the two causes of an account that cannot be used, and its retry calls `ensureLoaded`. Timetable and My Artists show it in place of their content, before their own error, and load their content when the User is there. Settings shows its small form in place of the Account section's rows and leaves the チケットの名義 section out: both show the User, so a second error would repeat the first, and either button would read both again. (v1.227.2 still showed two; the owner asked for one on 2027-01-02.) The card's `openScreenAgain` goes with the card.

`account.load_failed` is sent by `UserStore` already, once per session.

### 7. The expired sign-in

`AuthService.endSession('rejected' | 'forced')` runs just before the document is replaced, so the reason has to outlive it: one flag in `sessionStorage`. `ExpiredSignIn` writes it when it hears `SignedOut` with one of the two reasons, and the shell asks it at each start whether to tell the fan. It removes the flag when the snack is dismissed, by its action or by a swipe, and when the fan signs in, so only a reload before that shows the snack again. It is named in the list of device data that stays (`e2e/support/device-data.ts`), because it holds nothing about the fan.

Its snack stays until the fan acts, as the offer of an update does. The snack bar already lets such a snack step aside for the others, but remembers one only: with both waiting, a failed follow would wait behind them for ever. It keeps a list instead.

### 8. Colours and motion

Material 3's snackbar tokens: container `inverse-surface`, text `inverse-on-surface`, elevation 3, extra-small corner. Values `oklch(92% .012 275)` and `oklch(26% .04 275)`, 12.3:1. Material 3 defines no colour for a failed snackbar; the red icon, `oklch(50% .2 25)`, 5.2:1, follows IBM Carbon's high-contrast notification, where only the icon and the edge are red. Blue for what may recover and red for an account that cannot be used is this project's own choice.

The fades use the existing tokens: out with the fast effects spring (150 ms), in with `content-arrive` (250 ms). The 0.5 s before a repeated failure is shown is this project's own number: a failure within a frame or two looks as if the tap did nothing.

### 9. Delivery

- **Preview:** no. The owner decided this with the design.
- **Approval before archive:** yes, on screenshots of the release.

## Risks / Trade-offs

- [A button that does nothing because of a bug now stays silent] → The report reaches the team as before. The banner could not tell the fan what to do either.
- [A device without a mail app does nothing when the address is tapped] → The address is readable text. The owner checks the link on an Android phone after the release.
- [`navigator.onLine` says "connected" on a network without internet] → The cause is then "no answer", whose copy names the signal too.
- [About 40 places change at once] → Each keeps its first line; the test of decision 4 finds one that was missed.

## Migration Plan

One release of the fan web app, straight to production. Rollback: the previous release; the flag of decision 7 is ignored by it.

## Findings while building

- **A failed first screen stopped the whole start.** The router rejects Aurelia's start when the first route cannot be loaded, and the static start-up error page took over. The start now goes on when the app shell holds the failure, so the page error stands in the screen's place.
- **The end of a session is reported twice** (the refused request, then the forced sign-out). The expired sign-in remembers that it has been told, because a replaced snack counts as dismissed and would be forgotten.
- **A retry whose read rejects counts as a failed one.** Without that, the line with the time never appeared for a caller that rejects.
- **The small form's picture is 88 × 68 px**, the height its 144 × 112 drawing has at that width.
- **In the small form the support address breaks at the @**, since the whole address does not fit beside the picture.
- **A page error stands only for a read.** The screen that deletes an account used one for a failed deletion, and its automatic read would have sent the fan to the sign-in of the deletion when the connection returned. A failed deletion is a failed action: it is told in a note, and the delete control is offered again.
- **A sheet can be closed while it saves.** `IFailureSnack.beside(open, failure)` decides between the note and the snack for every sheet and form.
- **One failed navigation was reported twice.** The router announces the failure and also rejects a promise nobody handles with the same error. The error reporter sends an error object once, with the source that caught it first.
- **A screen can be left while its action runs.** The passkeys screen, the concert sheet and the home area prompt told such a failure in a note nobody saw; they count as closed now.
- **A page error was not centred on most screens.** Found in production with v1.227.0. Only Timetable, My Artists and Discovery centred it themselves, and Timetable's stood under the lane names. Every page (`.page`) now centres its page error, and a browser test measures the free area above and below on seven screens.
- **The app shell's rule for its own page error reached every other one.** It selected every `page-error` below the shell, which put the one of 行きたい公演、どれ？ in a second column. It selects the shell's own child only.
- **A row of Settings stayed "could not be read" after the connection returned**, while the page errors beside it were read again. The rows are read again at the same moment.
- **An unknown address below a screen showed the static start-up error.** The router takes `/tickets` as a match for `/tickets/x` and fails on the rest. Each screen now has a route for what follows its address, which shows the 404 page.
- **Reading again could take the fan for a guest.** An access token lives 30 minutes, and the app renews it at a start, on return to the foreground and before a request. A read after a longer time without a connection found no usable token and sent nothing, or asked as a guest. The page error and the rows of Settings renew the session before they read again, and open Welcome when it is over, as a request does (`src/services/renew-stale-session.ts`).

## Production check

- v1.227.0 (2027-01-02 14:03 JST) showed the copy, the time of a retry and the automatic read as specified, and the defects listed above under "Findings while building": page errors not centred, rows of Settings not read again, the 404 page below a screen.
- v1.227.2 (2027-01-02, frontend#1547) fixes them. Checked in Chrome at 390 px, in Japanese, signed in: My Artists, Timetable and Settings without a connection and with a blocked server show their cause and read by themselves when the connection returns; a retry that fails shows its time; a hype level changed without a connection goes back and the error snack says why; the page error stands in the middle on twelve screens; `/tickets/lottery` shows the 404 page.
- v1.227.4 (2027-01-02, frontend#1549) shows one page error on Settings. Checked the same way: one without a connection and one with a blocked server, in the Account section; チケットの名義 is not shown and comes back with the account when the connection returns.
- The owner looked at the screenshots and approved the archive on 2027-01-02. On an Android phone the contact row of Settings opened the mail app. The account error uses the same kind of link with a subject, which cannot be brought about by hand; its address and subject were read in production.
- The test account follows nobody, so the list of one artist for the hype check was answered in the browser. The failed change itself was the app's own request.
