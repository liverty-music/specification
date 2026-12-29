## Context

The notes of the session that split the living specs list 28 entries. The last one is a flaky backend test that another session has, so 27 are in scope. Each was treated as a claim: the sections below give the evidence for every verdict. Paths are at `origin/main` of 2026-12-29.

## Goals / Non-Goals

**Goals:**
- One reading of each corrected requirement, equal to what the code does and a test pins.
- A named home for every entry that cannot be corrected now.

**Non-Goals:**
- Changing behavior beyond the bug of D7.
- Specs that an open change modifies (D4).

## Decisions

### D1. The behavior was already decided in all 20 corrected entries

"Decided by" names what settles which half is right.

| Entry | What the product does | Decided by |
|---|---|---|
| `merge-guest-data-on-signup`: Welcome clears guest data | Log In and Get Started on Welcome keep the follows and the home area; the sign-in callback merges the follows, then clears | specification 2eee519b and frontend 28822dff (2026-12-09), which called the clearing a bug; `welcome-route.spec.ts:368` and `:414` |
| `follow-plan/change-subscription`: scheduled change | an unpaid upgrade leaves a scheduled end in place; every other change replaces it at once | `stripe_follow_plan.go:543-588` (`pending_if_incomplete`, the end is withdrawn in the same update); scenarios "Card declined", "The bank asks for authentication" |
| `lottery-entry/create`: after the end time | the Order that holds the card authorization is looked up before any check of a new entry | `lottery_entry_repo.go:153`; scenario "Same card authorization again" |
| `card-authorization/create`: requirement name | a Checkout's id is the idempotency key; an entry sends none | `stripe_card_authorization.go:177`; both scenarios |
| `order/issue`: name, full name | a Ticket carries neither the full name nor the phone number, on both paths | the requirement of the LotteryEntry path; `User` has only a full name |
| `order/issue`: the Order's own refund | the refund is of the entry's Order | `order_resale_workflow.go`, `refundWholeCharge` |
| `settlement/release`: the 12 hours | counted from the start of Release | "Pay each split once and record the release" in the same spec |
| `ticket-sale`: names events or is series-wide | a discovered sale whose events are all gone is for no event | "Deleting or merging events never makes a sale series-wide" |
| `ticket-sale/list-by-event`: no sale | only Organizers' sales count | `ticket_sale_uc.go:415`; scenario "Discovered sale naming the event" |
| `search-new-concerts`: failed or unchanged | a failed read of the attempt's check leaves the ConcertSearch unchanged; a later read fails it | `concert_search_workflow.go`: `checkSearch` and `readFailed` |
| `search-new-concerts`: representation check fails for good | as for the two other reads of the check: the background search fails, the ConcertSearch stays unchanged | `checkSearch` returns all three alike; archived change `2026-12-07-move-concert-search-to-flex-tier` |
| `organizer/deactivate`: name | the short name | `organizer_uc.go:530`; `entity/organization/get-by-name` |
| `event-delivery`: the second case | the report names the receiver when it is a receiver that has not started | `undelivered_integration_test.go` |
| `snack-bar`: display time | the update snack has no display time and gives way | "The app update snack gives way to every other snack" |
| `ui-primitives`: one card style | the prompt card is the one exception | prompt-card "The prompt card's presentation" |
| `bottom-nav-bar`: "action menu Menu" | a broken reference | the requirement names in `action-menu` |
| `artist-bubbles`: follow count | the orb gets the follow gestures of this session | "The orb's stage level counts only this session's follow gestures"; `artist-bubbles.spec.ts:1976` |
| `concert-sheet`: starts with the button | not with Paid | "The notification button while Tracking or Paid" |
| `bottom-sheet`: "within 160ms" | the close is the dismiss scroll, with no fixed duration | the scenarios' own text |
| organizer `design-tokens`: 20 px and 32 px | Japanese text is on 23 px and 35 px | "Japanese text takes the medium language height"; `m3-sys.css`, `:root:lang(ja)` |

A MODIFIED requirement cannot rename or drop a scenario, so `bottom-sheet` and two requirements of the guest data story are replaced by a requirement with a new name.

### D2. Three entries are dropped

- **`order/place`, NotFound against FailedPrecondition.** The split ended it: "A sale that requires verification needs an IdentityVerification" is a requirement of its own that says "failing with that error", and code and scenario return NotFound (`order_issue_uc.go`, `checkPlaceable`).
- **`concert/list-by-location`, "SHALL NOT leave out any Concert".** The split ended it: the text now says "visible to fans and dated in the given range".
- **`follow-plan/sync`, "Fan deleted".** Both halves hold: Sync stores nothing and ends the subscriptions. "Sync cleans up after a deleted fan" in the same spec says so for every state of the subscription.

### D3. Contradictions found while checking

- `merge-guest-data-on-signup`, "Cleanup on fresh tutorial start": [Get Started] clears guest data. `route/welcome` says the opposite, and so do the code and its test.
- The same story's action table stores `{ artistId, name }`; "Guest Data Storage" and the code store the artist, the hype level and who set it.
- `sign-up-or-sign-in` says an existing account is found by calling Create; the guest data story and `user-store.ts` (`getOrCreate`) read it first and call Create only on NotFound. The result for the fan is the same.
- `artist-bubbles` gives 10-15 particles in one requirement and 5-8 in another, and a hue spread of 20 degrees; the code colors 10-15 within 10 degrees (`orb-renderer.ts`, `injectColor`).
- The guest data story says the `language` key is removed after a merge. The `i18n` spec keeps it, because it holds the language last applied on the device, and so does the code. A fan who signs out sees Welcome in the account's language.
- `i18n` says tapping Login clears the guest home area before sign-in begins, the same bug that was fixed on 2026-12-09.
- `snack-bar` points to "Snack Bar Component" for the display times, which are now in another requirement.

### D4. Four entries wait for open changes

Their specs are modified by an open change, so they are in one issue, [specification#1759](https://github.com/liverty-music/specification/issues/1759), with these corrections:

| Entry | Waits for | Correction |
|---|---|---|
| `route/discovery`: kept preset | `make-bubble-names-readable` | Applying a custom range forgets the kept preset, so the next visit starts from 7日以内 (`concerts-filter-storage.ts`: `datePreset` is null after a custom range) |
| `route/discovery`: "in a single atomic operation" | `make-bubble-names-readable` | Say what must hold at the end, never more than 50 members and one body for each member shown, and drop "atomic" |
| `global/plan-list`: refused upgrade and downgrade | `require-verified-email-before-payment` | State both outcomes in the requirement texts, as the scenarios do |
| Behavior only in scenarios | both | `route/discovery`: the swap tile hidden in search mode and the custom range checks, for the first change; `route/new-resale-entry`: an existing entry shown instead of a second application, for the second |

`route/discovery` also has the broken reference "action menu Menu". Alternative considered: adding these deltas here. Two open changes that modify one requirement overwrite each other at archive.

Five more specs are shared with an open change:

| Spec | Shared with |
|---|---|
| `stories/merge-guest-data-on-signup` | `separate-display-name-from-legal-name` (adds the guest's display name; three requirements collide, see below) |
| `components/infrastructure/backend/process/event-delivery` | `separate-display-name-from-legal-name` |
| `components/infrastructure/fan/web/global/bottom-nav-bar` | `remove-fan-about-screen` |
| `components/infrastructure/fan/web/global/i18n` | `remove-fan-about-screen`, `require-verified-email-before-payment` |
| `components/infrastructure/fan/web/global/ui-primitives` | `describe-ui-primitives-as-behavior` |

Their corrections stay in this change. In four of the specs no requirement is modified by both, and an archive replaces only the requirements its deltas name.

In `merge-guest-data-on-signup`, `separate-display-name-from-legal-name` changes three requirements that this change changes too: both remove "Guest Data Cleanup" and "Guest data accumulates before signup and clears after merge", each with its own replacement, and both modify "Each guest data action has a defined effect and origin". This change is archived first, as the owner decided on 2026-12-30, because it is implemented and the plan of the other is not merged. The deltas of the other change are then written on top of the new requirements, adding only the display name.

The plan was to archive after those four. `remove-fan-about-screen` and `describe-ui-primitives-as-behavior` are archived. The owner decided on 2026-12-30 not to wait for `separate-display-name-from-legal-name`, whose plan is not merged, and `require-verified-email-before-payment`, which has 34 open tasks: until the archive, the wrong texts stay in the living specs.

### D5. Preview and approval before archive

- **Preview:** none. The only production change is the bug fix of D7, and unit tests can check it.
- **Approval before archive:** none. No screen or payment changes, and the owner approves the texts with this plan.

### D6. Tests

Every scenario of a modified requirement needs an `@spec` test before the archive. 30 have none under their current name. Most have an unannotated test; the frontend session annotates it when it checks the scenario, and writes one otherwise. The tests of D7 fail before the fix. The other new tests pass without a code change, because the behavior exists: each is run once against a deliberately broken copy of the behavior to show that it can fail.

### D7. A home area left by a failed sign-in

When the account cannot be loaded or created during the sign-in callback, the callback leaves early and `guest.home` stays (`sign-in-callback-route.ts:150` is not reached). Nothing removes it later: the user store's `SignedOut` handler does not touch it (`user-store.ts:120`) and `ensureLoaded` ignores it. After sign-out the next visitor on the device starts with that home area, and signing up would save it to their account. The follow store already handles both cases for follows.

The spec decided this before: "Each store SHALL clear its own guest data" at sign-out, and "Each store SHALL reconcile leftover guest data at application start". So the code is fixed:

- On `SignedOut` the user store empties the guest home area.
- When the user store loads the account, it creates a missing one with the stored home area, leaves an existing account's home area unchanged, and then empties the stored one.

`SignedOut` is also published when another account signs in after a session lapsed. The home area is then dropped with the follows, as "nothing the previous account left can be shown or sent for the new one" (`shared/services/auth-service.ts:673`) intends; the Timetable asks for a home area when the account has none.

Found while implementing:

- The three tests of this bug failed against `user-store.ts` as it was and pass with the fix.
- With the stored home area added inside the user store, the callback's own branch (create with the home, or load) did the same thing twice. The branch and `UserStore.create()` were removed: `ensureLoaded` is the one way the account is loaded.
- The other new tests of D6 passed without a code change, and each failed against a deliberately broken copy of its behavior.

Released as fan-web v1.217.1 (frontend#1441). Production check with the signed-in test account: on v1.216.0 a `guest.home` value put on the device was still there after a reload, on v1.217.1 it was gone.

## Risks / Trade-offs

- [A corrected text states something the code does not do] → each has a test under its scenario; a test that fails is a code bug, reported to the owner before anything is changed.
- [An open change starts to modify one of these specs] → the specification session merges `origin/main` and runs `openspec validate --strict` before the archive.
- [The waiting entries are forgotten] → the issue names the changes, and the session that splits the last held specs reads it.
