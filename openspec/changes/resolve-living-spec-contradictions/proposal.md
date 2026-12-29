## Why

Splitting the long requirements of the living specs turned up 27 places where a spec contradicts itself, another spec or the code. An agent that reads the wrong half builds the wrong thing: the guest data story, for example, still says that Welcome clears a guest's follows, a bug that was fixed on 2026-12-09.

Every entry was checked against the spec on `origin/main`, the code, its tests and the archived changes. One decided behavior exists in each case, and the product follows it in all but one: a guest's home area can stay on the device after a failed sign-in, even after sign-out.

## What Changes

- 20 entries are corrected. Three of them touch money or a fan's data in a way worth reading: `merge-guest-data-on-signup` (Welcome keeps a guest's follows and home area), `follow-plan/change-subscription` (an upgrade that is not paid yet leaves a scheduled change in place) and `lottery-entry/create` (a repeated card authorization returns the first entry even when a new entry would be refused).
- One new scenario, "Representation check fails for good", states what the background concert search already does; a new backend test covers it.
- The fan app removes a home area left by a failed sign-in, at the next start or at sign-out (bug fix; design.md D7).
- Seven more contradictions found while checking are corrected: five in the same specs, one in `stories/sign-up-or-sign-in` and one in `global/i18n` (design.md D3).
- 3 entries are dropped, because the spec is right as it stands (design.md D2).
- 4 entries wait: their specs are being modified by `make-bubble-names-readable` and `require-verified-email-before-payment`. An issue keeps them, with the corrected texts (design.md D4).
- The specs are updated after `separate-display-name-from-legal-name`, `remove-fan-about-screen`, `require-verified-email-before-payment` and `describe-ui-primitives-as-behavior` are archived, because they share five of them (design.md D4).
- Stale code comments that repeat the wrong guest data rule are corrected in the frontend.

No screen, fan action or RPC changes, so no analytics event is needed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stories/merge-guest-data-on-signup`: guest data is removed after a merge and at sign-out, never on Welcome; the `language` key stays; a home area left by a failed sign-in is settled at the next start; the shape of a stored follow
- `stories/sign-up-or-sign-in` (also its Purpose diagram): the account is read first and created only when there is none
- `components/entity/ticket-sale`: a discovered sale can be for no event after its events were deleted or merged away
- `components/entity/follow-plan/change-subscription`: which changes replace a scheduled one at once
- `components/entity/lottery-entry/create`: a repeated card authorization comes before every refusal of a new entry
- `components/entity/card-authorization/create` (also its Purpose): a requirement name that matches its text
- `components/usecase/concert/search-new-concerts`: which failed reads fail the ConcertSearch and which leave it unchanged
- `components/usecase/order/issue`: the user's full name; whose refund a Cancelled listing causes
- `components/usecase/organizer/deactivate`: the Organization is found by the Organizer's short name
- `components/usecase/settlement/release`: what the 12 hours are counted from
- `components/usecase/ticket-sale/list-by-event`: no Organizer's sale names the event
- `components/infrastructure/backend/process/event-delivery`: when the report names the receiver
- `components/infrastructure/fan/web/global/artist-bubbles`: the follow count the orb uses; how many particles take an artist's color
- `components/infrastructure/fan/web/global/bottom-nav-bar`: references to the action menu's requirements
- `components/infrastructure/fan/web/global/bottom-sheet`: scenario names that match the dismiss scroll
- `components/infrastructure/fan/web/global/concert-sheet`: no notification button with Paid
- `components/infrastructure/fan/web/global/i18n`: guest data is reset when a sign-in or sign-up completes, not when Login is tapped
- `components/infrastructure/fan/web/global/snack-bar`: the app update snack is the exception to the display time; two references
- `components/infrastructure/fan/web/global/ui-primitives`: the prompt card's gradient line is the one exception to the card style
- `components/infrastructure/organizer/web/global/design-tokens`: line heights come from the Japanese column of the type style table

The entities and entity behaviors behind the modified usecases are unchanged: their own specs already say what the corrected usecase texts say.

## Impact

- `specification`: the delta specs, two Purpose sections and one issue.
- `backend`: one new unit test; no production code.
- `frontend`: the fix in the user store, test annotations, tests for scenarios that had none, and three comments.
- One release of `fan-web`. No migration and no step for the owner.
