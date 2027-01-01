## Context

The behaviour is in production since fan-web v1.219.4 (liverty-music/frontend#1484). This change only records it.

- Release: none. Preview: none. Only tests change.
- Approval before archive: not needed. No UI, data or infrastructure changes.
- Analytics: no event.

## Goals / Non-Goals

**Goals:** state the shipped behaviour as a requirement, with a test for each scenario.

**Non-Goals:** the focus when a code ends (FailedPrecondition, ResourceExhausted, AlreadyExists). The code field is
then disabled and loses the focus, and the step has no other field to take it. The shipped fix left this as it is.

## Decisions

- The requirement names the three kinds of tap instead of "a tap that leads to typing": sending a malformed
  address also leads back to typing, but the focus stays on the button there.
- It agrees with the requirements that exist:
  - "The sheet shows that the code is being checked" and the scenario "Wrong code" keep or put the focus in the
    code field while and after a code is checked. Neither is one of the three taps nor an opening.
  - `global/bottom-sheet` says the focus moves into a sheet that opens. It goes to the sheet itself, not to a field.

## Verified against the code

`src/components/email-verification-sheet/email-verification-sheet.ts` on frontend `main`: `toAddressStep`,
`sendToAddress`, `resend` and `reload` call `focusStepField`, which focuses the field of the view then shown;
`show` does not call it. `load` and `sendFirstCode` show the
failed view (`loadFailed`) for the two failures of the retry requirement. The requirement covers only a server that
cannot be reached: a Create refused with ResourceExhausted shows the code step ("A new code can be sent after 60
seconds"), and one refused with FailedPrecondition is left out because the address is
already verified there, and the app does not show that yet (first gap in the next section).

## Gaps found in the app, not fixed here

This change touches no app code. Both gaps go to the owner as a follow-up.

- When the address is verified on another device between Get and the first Create, Create fails with
  FailedPrecondition and `sendFirstCode` shows the failed view. "The sheet shows that the address is verified" asks
  for the verified view, as `resend` shows it.
- When 「再試行」 fails again, the tapped button was removed while loading and no field takes the focus, so the focus
  leaves the sheet. Sending an address that fails probably does the same, since its button is disabled while sending;
  this one is read from the code and not reproduced.

## Risks / Trade-offs

- That the keyboard of a phone opens with these taps was not checked on a real device → the requirement speaks of
  the focus only.
