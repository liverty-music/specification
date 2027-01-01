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
seconds"), and one refused with FailedPrecondition, an address verified on another device between Get and Create,
belongs to "The sheet shows that the address is verified".

## Risks / Trade-offs

- That the keyboard of a phone opens with these taps was not checked on a real device → the requirement speaks of
  the focus only.
