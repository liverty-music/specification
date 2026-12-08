# Tasks

All tasks are in the `frontend` repository and ship in one PR.

## 1. Page identity (components/infrastructure/fan/web/global/page-header)

- [ ] 1.1 Split the shell's page identity (design Decision 1): `showNav` and a new `showHeader` keep reading the loading route's data from `IShellRoute`; the header's title text reads the displayed route's `titleKey` from `ICurrentRoute`; `app-shell.html` gates `<page-header>` on `showHeader`. Update `app-shell.stories.ts` for the new source of the title. Verify `test/app-shell.spec.ts` "A screen attaches under the chrome it shows" asserts, at the page's `attached()`, header and nav presence, and, after navigation-end, the title, for welcome → Discovery, back, and → About
- [ ] 1.2 Add a unit test for "A slow screen keeps the shown screen's title": a stub route whose `loading` resolves after the test advances 1.5 s of fake time; until it resolves, the header title and the active tab are the previous route's, and both change after navigation-end. Annotate it `@spec`
- [ ] 1.3 Strengthen "A failed navigation leaves identity unchanged": add a navigation whose route `loading` throws after `ShellRouteHook` has run, and assert the title, the active tab, the header's presence and the nav bar's presence are those of the previous route afterwards, and the title never showed the failed target

## 2. Discovery fixes (components/infrastructure/fan/web/route/discovery, global/artist-bubbles)

- [ ] 2.1 Serialize similar loads in `ArtistBubbleStore.loadSimilar` (design Decision 2). Verify with a unit test of two quick taps: both artists' similar artists are requested in order, both are added, and no "no more similar artists" snack is shown (`artist-bubble-store.spec.ts`, and `discovery-route.spec.ts` for the snack)
- [ ] 2.2 Call `preventDefault()` in `onArtistSelected` for an already-followed artist (design Decision 3). Verify "Following an already-followed artist" with a test that dispatches the canvas's cancelable `artist-selected` event: the bubble stays in the field, no follow is sent, and no `ListSimilar` request is made
- [ ] 2.3 Cap `lightRayWidthMax` at follow 5 (design Decision 4). Verify `test/components/stage-effects.spec.ts` "Stage parameters at six or more follows" compares every parameter at follows 6 and 10 with follow 5, `lightRayWidthMax` included
- [ ] 2.4 Make the signed-in unfollow optimistic with rollback (design Decision 5). Verify in `follow-store.spec.ts` "Unfollow an artist" that the count drops before the RPC resolves, and that a rejected RPC puts the artist back at its old index and rethrows
- [ ] 2.5 Small fixes (design Decision 6), each with a unit test: an unset `--orb-baseline` logs an error; a tap-origin spawn past 50 bodies is capped and logged like the other additions; the timetable-ready watch waits for `headerSlot.element`; `--bubble-floor-clearance` is read again when the swap tile appears or goes and the physics floor follows it
- [ ] 2.6 Point the tests of the corrected spec text at the new wording: "Similar artist bubble spawning" asserts the pushed-out bubbles start fading in the same reconcile that queues the new spawns; "Similar artist spawning after search follow" asserts `need-more-bubbles` is dispatched when the absorption starts and the new bubbles spawn at (50 %, 17 %) of the canvas; "Orb radius increases on follow" asserts the radius moves toward the target on the next frame and reaches it within 200 ms of frames; "Button opens the Timetable" taps the 「完成しました！」 link and checks that `/timetable` opens

## 3. Tests that check their THEN clauses

- [ ] 3.1 artist-bubbles: "The floor moves with the field's size" asserts `physics.init` receives `fieldLayout(newHeight).floorY` on a resize and a bubble below it is moved back above it; "The floor stays where it is as the orb grows" asserts a resting bubble's position does not change while the orb grows from 0 to 5 follows; "The FAB overlaps the orb's bottom edge" reads its baseline from the CSS custom property the stylesheet sets, not a copied constant
- [ ] 3.2 Discovery field consistency: "Adding bubbles synchronizes pool and physics", "Removing a bubble synchronizes pool and physics", "Eviction synchronizes pool and physics", "Background refresh preserves render parity" and "Reconcile to a target list" each assert the pool's ids equal the physics bodies' ids after the operation; "Physics never silently drops a target member" asserts the warn log
- [ ] 3.3 Discovery tap flow: "No similar artists found" asserts the field is unchanged; "Successful tap and refill (Steps 3-4)" adds a second tap and asserts no duplicate artist; "Already-followed artists" asserts followed artists are absent from the field; "Similar artists push the oldest shown bubbles out of sight" asserts the 10 faded-out bubbles are the earliest entered
- [ ] 3.4 Discovery follow and guidance: "Guest user follows artist via bubble tap" and "Follow RPC called on bubble tap" assert the guest follow is stored on the device and no follow request is sent; "Onboarding guidance overlay" asserts page help is not opened; "Typing swaps Reset for Clear" asserts search mode begins; "At rest" gets its `@spec` annotation on the layout test that covers it
- [ ] 3.5 Discovery ready link: "Ready timetable is offered without a spotlight", "Ready by follows alone", "Ready by found concerts" and "Already ready when Discovery opens" assert the rendered 「完成しました！」 link; "Already ready when Discovery opens" also covers follows restored with their concert lookups
- [ ] 3.6 "A short field keeps its bubbles clear of the swap tile" reads the 118 px clearance from `discovery-swap.css`'s custom property and asserts no resting bubble lies in the band the tile keeps clear

## 4. Ship and check in production

- [ ] 4.1 Open the PR citing this change, get CI green and every inline review comment answered, run the gemini-review, merge, and cut the frontend release. Verify the release's rollout in prod (`CLOUDSDK_ACTIVE_CONFIG_NAME=liverty-music`, read-only)
- [ ] 4.2 In prod with Playwright: Welcome → Discovery lays the field out once (the `field-measured` E2E of the archived change, run against prod), two quick bubble taps bring both artists' similar artists with no false snack, and a tap on My Artists from Discovery shows the Discovery title until My Artists is displayed. Record the results in this task
