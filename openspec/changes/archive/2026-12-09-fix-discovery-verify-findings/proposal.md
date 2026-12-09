## Why

`/opsx:verify` on the archived change `widen-discovery-bubble-field` (2026-12-09) found no critical issue but a set of warnings and suggestions on Discovery, the artist bubbles and the page header. Some are places where the spec text describes a behaviour the app was never meant to have; the rest are real defects or tests that do not check what their scenario says. One of them is a regression of that change: since the shell decides the page identity while the next route loads (frontend#1230), a load slower than 1 s shows the new page's title over the old page, while the active tab still names the old one.

## What Changes

Spec text that is corrected to the intended behaviour (the app already behaves this way, except the page header):

- **Similar bubbles spawn as the pushed-out bubbles start fading**, not after they have faded. Waiting 300 ms for the fade would delay the answer to the tap.
- **The orb starts growing on the next frame and reaches its new radius in about 200 ms**, instead of jumping to it. The easing is what makes the growth readable.
- **The ready control in the page header is a link** to the Timetable, not a button. The scenario "Button opens the Timetable" keeps its name and its test taps the link.
- **After a follow from search, the similar artists are requested when the absorption starts**, not when it ends, so they can arrive while it plays.
- **Page header: only whether the header and the navigation bar show is decided before the next screen is laid out.** The title changes with the active tab, when the navigation completes. The screen transition holds the old screen for at most 1 s; past that, the title must still name the screen that is shown.

Defects fixed against the current spec (no spec text change):

- A second bubble tap while similar artists are loading shows a false "no more similar artists" snack and never loads the second artist's similar artists.
- Tapping an already-followed artist's bubble removes it and requests similar artists; the spec says nothing changes and no request is sent.
- The light rays' maximum width keeps growing from follow 5 to 6; stage parameters must be equal from follow 5 on.
- A signed-in unfollow lowers the followed count only after the server answers; the spec says at once.
- Small robustness fixes: a missing orb baseline fails loudly instead of using 0; bubbles spawned at a tap respect the 50-body cap; the ready watch waits for the header slot; the bubble floor clearance is read again when the swap tile appears or goes.
- Tests that do not check their scenario's THEN clauses are made to check them (listed in tasks.md).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/infrastructure/fan/web/route/discovery`: "Similar Artist Chain Reaction" (spawn timing during the fade; similar request at absorption start after a search follow), and "Onboarding progress in the page header" and "Following artists on Discovery" (the ready control is a link).
- `components/infrastructure/fan/web/global/artist-bubbles`: "Growing orb behind a fixed bubble floor" (the orb eases to its new radius).
- `components/infrastructure/fan/web/global/page-header`: "Page identity follows the displayed route" (only header and navigation bar presence is decided early; the title follows the displayed route).

## Impact

- frontend only: `src/app-shell.ts` and its hook and service for the page identity, Discovery's route and its bubble store, `artist-bubbles` (physics, stage effects, orb), `follow-store.ts`, and their unit and E2E tests.
- No proto, backend or infrastructure change. One frontend release, checked read-only in production.
