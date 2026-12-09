# Tasks

All tasks are in the `frontend` repository and ship in one PR.

## 1. Page identity (components/infrastructure/fan/web/global/page-header)

- [x] 1.1 Split the shell's page identity (design Decision 1): `showNav` and a new `showHeader` keep reading the loading route's data from `IShellRoute`; the header's title text reads the displayed route's `titleKey` from `ICurrentRoute`; `app-shell.html` gates `<page-header>` on `showHeader`. Update `app-shell.stories.ts` for the new source of the title. Verify `test/app-shell.spec.ts` "A screen attaches under the chrome it shows" asserts, at the page's `attached()`, header and nav presence, and, after navigation-end, the title, for welcome → Discovery, back, and → About
- [x] 1.2 Add a unit test for "A slow screen keeps the shown screen's title": a stub route whose `loading` resolves after the test advances 1.5 s of fake time; until it resolves, the header title and the active tab are the previous route's, and both change after navigation-end; a second case from welcome shows the page header with no title until navigation-end. Annotate it `@spec`
- [x] 1.3 Strengthen "A failed navigation leaves identity unchanged": add a navigation whose route `loading` throws after `ShellRouteHook` has run, and assert the title, the active tab, the header's presence and the nav bar's presence are those of the previous route afterwards, and the title never showed the failed target

## 2. Discovery fixes (components/infrastructure/fan/web/route/discovery, global/artist-bubbles)

- [x] 2.1 Serialize similar loads in `ArtistBubbleStore.loadSimilar` (design Decision 2). Verify with a unit test of two quick taps: both artists' similar artists are requested in order, both are added, and no "no more similar artists" snack is shown (`artist-bubble-store.spec.ts`, and `discovery-route.spec.ts` for the snack)
- [x] 2.2 Call `preventDefault()` in `onArtistSelected` for an already-followed artist (design Decision 3). Verify "Following an already-followed artist" with a test that dispatches the canvas's cancelable `artist-selected` event: the bubble stays in the field, no follow is sent, and no `ListSimilar` request is made
- [x] 2.3 Cap `lightRayWidthMax` at follow 5 (design Decision 4). Verify `test/components/stage-effects.spec.ts` "Stage parameters at six or more follows" compares every parameter at follows 6 and 10 with follow 5, `lightRayWidthMax` included
- [x] 2.4 Make the signed-in unfollow optimistic with rollback (design Decision 5). Verify in `follow-store.spec.ts` "Unfollow an artist" that the count drops before the RPC resolves, and that a rejected RPC puts the artist back at its old index and rethrows
- [x] 2.5 Small fixes (design Decision 6), each with a unit test: an unset `--orb-baseline` logs an error; a tap-origin spawn past 50 bodies is capped and logged like the other additions; the timetable-ready watch waits for `headerSlot.element`; `--bubble-floor-clearance` is read again when the swap tile appears or goes and the physics floor follows it
- [x] 2.6 Point the tests of the corrected spec text at the new wording: "Similar artist bubble spawning" asserts the pushed-out bubbles start fading in the same reconcile that queues the new spawns; "Similar artist spawning after search follow" asserts `need-more-bubbles` is dispatched when the absorption starts and the new bubbles spawn at (50 %, 17 %) of the canvas; "Orb radius increases on follow" asserts the radius moves toward the target on the next frame and reaches it within 200 ms of frames; "Button opens the Timetable" taps the 「完成しました！」 link and checks that `/timetable` opens

## 3. Tests that check their THEN clauses

- [x] 3.1 artist-bubbles: "The floor moves with the field's size" asserts `physics.init` receives `fieldLayout(newHeight).floorY` on a resize and a bubble below it is moved back above it; "The floor stays where it is as the orb grows" asserts a resting bubble's position does not change while the orb grows from 0 to 5 follows; "The FAB overlaps the orb's bottom edge" reads its baseline from the CSS custom property the stylesheet sets, not a copied constant
- [x] 3.2 Discovery field consistency: "Adding bubbles synchronizes pool and physics", "Removing a bubble synchronizes pool and physics", "Eviction synchronizes pool and physics", "Background refresh preserves render parity" and "Reconcile to a target list" each assert the pool's ids equal the physics bodies' ids after the operation; "Physics never silently drops a target member" asserts the warn log
- [x] 3.3 Discovery tap flow: "No similar artists found" asserts the field is unchanged; "Successful tap and refill (Steps 3-4)" adds a second tap and asserts no duplicate artist; "Already-followed artists" asserts followed artists are absent from the field; "Similar artists push the oldest shown bubbles out of sight" asserts the 10 faded-out bubbles are the earliest entered
- [x] 3.4 Discovery follow and guidance: "Guest user follows artist via bubble tap" and "Follow RPC called on bubble tap" assert the guest follow is stored on the device and no follow request is sent; "Onboarding guidance overlay" asserts page help is not opened; "Typing swaps Reset for Clear" asserts search mode begins; "At rest" gets its `@spec` annotation on the layout test that covers it
- [x] 3.5 Discovery ready link: "Ready timetable is offered without a spotlight", "Ready by follows alone", "Ready by found concerts" and "Already ready when Discovery opens" assert the rendered 「完成しました！」 link; "Already ready when Discovery opens" also covers follows restored with their concert lookups
- [x] 3.6 "A short field keeps its bubbles clear of the swap tile" reads the 118 px clearance from `discovery-swap.css`'s custom property and asserts no resting bubble lies in the band the tile keeps clear

## 4. Ship and check in production

- [x] 4.1 Open the PR citing this change, get CI green and every inline review comment answered, run the gemini-review, merge, and cut the frontend release. Verify the release's rollout in prod (`CLOUDSDK_ACTIVE_CONFIG_NAME=liverty-music`, read-only)
  - Done 2026-12-09: liverty-music/frontend#1236 merged (0e7efba0), release v1.189.4 promoted to prod AR, cloud-provisioning pin bumped to v1.189.4, `fan-web-app` in namespace `frontend` rolled out with both pods on `fan-web:v1.189.4`.
- [x] 4.2 In prod with Playwright: Welcome → Discovery lays the field out once (the `field-measured` E2E of the archived change, run against prod), two quick bubble taps bring both artists' similar artists with no false snack, and a tap on My Artists from Discovery shows the Discovery title until My Artists is displayed. Record the results in this task
  - Done 2026-12-09 against https://liverty-music.app (v1.189.4, Pixel 7 profile):
    - Welcome → Discovery as a guest: every `field-measured` reported 647 px, the field's height (one size, no squeeze).
    - Two quick taps as a guest (yama, then SUPER BEAVER): ListSimilar was requested for both artists, both tapped bubbles left the field (34 real bubbles after), and no 「類似アーティスト」 snack appeared; the only snack was SUPER BEAVER's found-concerts notice.
    - Signed in, Discovery → My Artists tab, sampled every frame: the title read Discovery while discovery-route alone was shown and My Artists once my-artists-route alone was shown; it never showed My Artists ahead of the screen. My Artists loaded in under the 1 s transition patience, so the slower-than-patience case stays covered by the unit tests only.

## 5. Close-out findings

- [x] 5.1 Fix the three `/opsx:verify` suggestions: the bubble field's floor band and the swap tile read one view-model value (`showsSwapTile`), `orb-renderer.spec.ts` reads `--orb-baseline` through `test/helpers/css-length.ts`, and the bubble field reads its lengths without a silent 0 for a host that is not an element
  - Done 2026-12-09: liverty-music/frontend#1240 merged (d382118e), Gemini review and commit review found nothing, release v1.189.5.
