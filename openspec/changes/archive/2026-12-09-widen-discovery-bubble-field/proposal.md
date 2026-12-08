## Why

On a Pixel 11 (about 412 px wide) during onboarding, the Discovery bubble field is squeezed to about 332 px of height: the onboarding progress row takes about 52 px under the search bar, and the orb takes about 194 px under the bubbles (radius 60 to 90, its centre fixed 80 px above a floor that leaves about 40 px for the FAB). Fifty bubbles of radius 30 to 45 need about 224,000 px², while the field offers about 137,000 px², so bubbles overlap and a fingertip lands on two of them. The cause is that the bubble count and the orb size depend only on the screen width (50 bubbles and the large orb from 390 px up), not on the room the field actually has.

## What Changes

- The orb no longer switches between two curves at 390 px. One curve applies at every width: a small seed radius, and a ceiling proportional to the bubble field's height.
- The orb's bottom stays on one baseline at every width and the orb grows upward from it. The baseline sits low enough that the FAB covers the orb's bottom edge by about 12 px.
- The bubbles' floor is fixed for the visit: it no longer rises as the orb grows. The orb is drawn behind the bubbles, as the light rays already are, so a grown orb may pass behind the lowest bubbles.
- The onboarding progress moves from the row under the search bar into the page header's trailing area: a ring in the bar's gradient with the percent, and at 100% the 「完成しました！」 button. The bubble field takes back the row's height.
- The number of bubbles shown follows the bubble field's measured area above its floor, so the field is well filled but not overpacked, instead of 50 or 30 by width. **BREAKING** for the spec's fixed 50/30 display counts.
- The initial load always fetches the same pool of up to 50 artists whatever the screen; similar artists are taken evenly from each seed and interleaved, the field shows as many as fit, and the rest wait as a reserve.

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `components/infrastructure/fan/web/route/discovery`: the displayed bubble count follows the field's area and the orb sits on one baseline (new "The bubble field's size sets how many bubbles it shows", replacing "Small-screen bubble and orb density adaptation"; DNA Extraction UI Concept; Bubble Field Consistency and Capacity Enforcement; Physics layer is a pure projection of the field; the frame reference setup of Physics-Based Bubble Animation), the initial load's ListSimilar limits no longer depend on the screen and seeds are interleaved (Bubble pool initialization based on followed-artist count) and the similar artists of a tap enter the field first (Similar Artist Chain Reaction, Tap-to-refill flow), and the onboarding progress moves into the page header (new "Onboarding progress in the page header", replacing "Onboarding progress row"; wording in Followed count reflects localStorage state, A guest's follows and the ready timetable are reported, Following artists on Discovery, Artists view on the Discovery tab and The search bar's trailing slot).
- `components/infrastructure/fan/web/global/artist-bubbles`: one orb radius curve scaled to the field's height (Stage-level escalation system), and a fixed floor with the orb drawn behind the bubbles (new "Growing orb behind a fixed bubble floor", replacing "Growing orb with dynamic bubble boundary").
- `components/infrastructure/fan/web/global/page-header`: the header title and whether the header and the navigation bar show change before the next screen is laid out, not when the navigation completes, so Discovery opened from Welcome lays out its bubble field once (Page identity follows the displayed route; added by task 4.4 after the production check).
- `stories/complete-onboarding`: wording only, the Discovery progress row becomes the onboarding progress on Discovery (Onboarding is one latched state).

## Impact

- frontend only: `src/components/artist-bubbles/` (orb renderer, stage effects, physics floor, draw order, display capacity), `src/services/artist-bubble-store.ts` and `bubble-invariants.ts` (fixed fetch pool, interleaving, removal of the width-based capacity), `src/services/discovery-prefetch-task.ts`, `src/routes/discovery/` (layout rows, swap tile offset), `src/components/onboarding-progress/` and the app shell's page header (compact progress).
- No proto, backend or infrastructure change. `ArtistService.ListSimilar` is called with a per-seed limit of 50 divided by the seed count on every screen (today 30 divided by it below 390 px).
- The onboarding flow and visual regression baselines of Discovery change.
