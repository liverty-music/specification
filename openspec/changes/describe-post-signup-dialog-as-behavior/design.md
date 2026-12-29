## Context

See proposal.md, "Why". `require-verified-email-before-payment` adds a requirement to the same spec and changes none of these.

## Goals / Non-Goals

**Goals:** each requirement says what a fan sees; the implementation choices worth keeping are recorded here.

**Non-Goals:** any change a fan can see.

## Decisions

### How a first sign-up is told from a sign-in

The route `auth/callback` (`sign-in-callback-route.ts`) reads the flow carried in the OIDC state (`resolveAuthFlow`), narrowed by `created` from the call that reads or creates the User, and skips a sign-up that started on a Concert page. A missing flow counts as not a sign-up.

### How the owed sequence is kept

The device keeps one value (`postSignupShown`: `pending`, or `pending-track` after the ticket sale notification button), cleared when the dialog opens or when it has no step.

### Opening at creation

The dialog opens also when it is told to before it is attached (the Timetable sets the value while loading). `bottom-sheet` opens in `attached` in that case.

### Release

- **Preview:** none. Nothing a fan sees changes.
- **Approval before archive:** not needed.
- **Analytics:** no event.

## Risks / Trade-offs

- [The opening-at-creation scenario is dropped] → the Timetable's specs for the celebration and dialog fail if the dialog stops opening.
