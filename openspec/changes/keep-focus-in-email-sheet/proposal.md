## Why

Some taps in the email verification sheet remove or disable the button that was tapped, so the focus left the
sheet. fan-web v1.219.4 (liverty-music/frontend#1484) fixed it by moving the focus to the field the tap leads
to. The change that introduced the sheet was already archived, so the living spec does not say this, and a later
refactor could remove it unnoticed.

## What Changes

- New requirement: after a tap that leads to typing, the field of the step then shown has the focus; opening the
  sheet focuses no field, so the keyboard does not cover it.
- New requirement: when the sheet cannot load the fan's step, it says so and offers 「再試行」. The focus requirement
  builds on this behaviour, which is also in production and was in no spec.
- The existing frontend tests of this behaviour name the scenarios they cover, and one test is added for a first
  code that cannot be sent.
- The app does not change: it already behaves this way in production.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/global/email-verification-sheet`: two requirements added, on where the
  focus goes after a tap and on opening, and on the retry when the fan's step cannot be loaded.

## Impact

- `frontend`: `@spec` annotations and one new test in
  `test/components/email-verification-sheet.fixture.spec.ts`. Tests only, so no release.
- Analytics: no event. No screen or fan action is added or changed.
