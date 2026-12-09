## Context

The findings come from `/opsx:verify` on the archived change `widen-discovery-bubble-field` (see proposal.md, Why). Each was checked against frontend `main` at 97d261e7. The code facts the decisions below rest on:

- **Page identity.** `ShellRouteHook` (a global `loading` lifecycle hook, frontend#1230) writes the loading route's `data` into `IShellRoute`; `AppShell.titleKey` and `AppShell.showNav` read it, so the title and the chrome both change before the page attaches. The bottom-nav highlight is the router's own `isActive`, which changes at `au:router:navigation-end`. `ScreenTransition` runs every navigation in a View Transition whose update resolves at navigation-end, or after `PAGE_CHANGE_PATIENCE_MS = 1000` (`src/services/screen-transition.ts:24`), after which the live DOM, still showing the old page, is in view.
- **Rapid taps.** `ArtistBubbleStore.loadSimilar` returns `false` at once when a load is running (`if (this.isLoading) return false`), and `DiscoveryRoute.onNeedMoreBubbles` treats `false` as "no more similar artists".
- **Already-followed bubble.** `DiscoveryRoute.onArtistSelected` returns early for a followed artist without `preventDefault()`, so the canvas goes on to absorb the bubble and dispatch `need-more-bubbles`.
- **Light rays.** `stage-effects.ts` computes `lightRayWidthMax` from the raw follow count (`Math.min(0.25, 0.12 + (fc - 2) * 0.04)`): 0.24 at 5, 0.25 at 6 and after.
- **Unfollow.** `FollowStore.unfollow` for a signed-in fan awaits the RPC before removing the artist from `followedArtists`.

## Goals / Non-Goals

**Goals:**
- The page header never names a screen that is not shown, while Discovery is still laid out once under its final chrome.
- Every finding of the verify run is fixed in code, in a test, or in spec text, in one frontend PR.

**Non-Goals:**
- Changing how long ScreenTransition holds the old screen, or making slow routes faster.
- Renaming the scenario "Button opens the Timetable". OpenSpec 1.13.2 rejects a MODIFIED block that drops a scenario of the current spec (`validator.js`: "omits scenario(s) the current spec still has"), so a rename would need a REMOVED and ADDED pair of the whole requirement. The scenario keeps its name; its text says link.

## Decisions

### 1. Chrome early, title at navigation-end

`IShellRoute` keeps deciding the chrome: `showNav` and a new `showHeader` (`chrome !== false && header !== false && titleKey`) read the loading route's data, so the header and the navigation bar are present before the page attaches. The header's title text reads the displayed route instead (`ICurrentRoute`'s config data, updated at navigation-end), the same moment the bottom-nav highlight moves. The navigation-error and navigation-cancel handler that restores `IShellRoute` stays.

- When the header appears from a screen without one (welcome → Discovery), it is empty until navigation-end. Within 1 s this happens inside the View Transition, which shows the old picture until navigation-end, so the fan never sees the empty header; past 1 s it does (see Risks).
- Alternative: keep the title in `IShellRoute` and delay only the screens slower than 1 s. Rejected: it needs a timer that mirrors ScreenTransition's patience, two sources of the title, and still names the wrong screen if the two timers disagree.
- Alternative: revert to setting everything at navigation-end. Rejected: Discovery's bubble field would again be laid out before the header and nav bar appear (the cold-load jam task 4.4 of the archived change fixed).

### 2. Similar loads run one after another

`loadSimilar` chains each call on the previous one (a promise kept on the store) instead of refusing while one runs. A second tap therefore loads the second artist's similar artists after the first load ends, and its result says honestly whether anything was added. The "no more similar artists" snack keeps its meaning: only a load that ran and found nothing returns `false`.

- Alternative: drop the second tap's load silently. Rejected: the spec's "Successful tap and refill" expects each tap to bring its artist's similar artists.

### 3. An already-followed bubble is left alone

`onArtistSelected` calls `preventDefault()` for an already-followed artist, which the canvas already honours for the follow limit (`discovery-route.ts`, `isAtLimit`), so the bubble stays and no `need-more-bubbles` is sent. The test drives the canvas's event, not the route method alone.

### 4. Light ray width caps at follow 5

`lightRayWidthMax` uses `Math.min(fc, FULL_SHOW)`, so it is 0.24 from follow 5 on; follow 5 looks as it does today and follow 6 no longer widens the rays.

### 5. Optimistic signed-in unfollow

`unfollow` removes the artist from `followedArtists` first and puts it back at its old index if the RPC fails, then rethrows, the same shape as `follow()` (frontend Review criteria, "`@observable` mutations update optimistically and roll back"). The haptic confirm stays after the RPC resolves.

### 6. Small fixes

- `readLength('--orb-baseline')` logs an error through the component's logger when the property is unset, instead of using 0 silently; the field is still laid out so Discovery stays usable.
- `spawnBubblesAt` and `releaseQueuedSpawns` go through the same 50-body cap and its log as the other additions.
- The timetable-ready `@watch` in `discovery-route.ts` also reads `headerSlot.element`, so the ready link is placed once the slot exists.
- `--bubble-floor-clearance` is read again when the swap tile appears or goes (the guest-to-fan switch), not only on resize, so the floor follows the band the tile keeps clear.

### 6a. The orb reaches its new radius in 200 ms (found during apply)

The proposal assumed the orb already reached its new radius in about 200 ms. It did not: `OrbRenderer.update` eased the radius exponentially by `delta / 200` per frame, which at 16 ms frames is about 65 % of the way after 200 ms. The radius now runs one ease-out tween of `ORB_GROWTH_MS = 200` from the radius it had when the target changed, so a follow during the growth restarts from there and nothing stacks. `baseIntensity` keeps its exponential smoothing, which no scenario times.

### 7. Tests check their THEN clauses

Each scenario in tasks.md section 3 gets assertions for every THEN and AND clause, and its `@spec` annotation stays on that test. The page header's failure scenario adds a navigation that fails after `loading` (a `loading` that throws), the case the shell hook now has to undo.

## Risks / Trade-offs

- [On a load slower than 1 s, the chrome of the new screen shows over the old one: welcome → Discovery shows an empty page header and the navigation bar over welcome, and the Timetable → a concert page removes the header over the Timetable until the concert page is displayed] → Accepted: deciding the chrome early is what lays Discovery out once, and undoing it when the transition's patience ends would bring back the squeeze for exactly the slow loads. The header never shows a wrong title, and the state lasts only until navigation-end. The spec states it (page-header, "Page identity follows the displayed route").
- [The header is empty for a moment when it appears outside a View Transition (a browser without `startViewTransition`)] → Every supported browser has View Transitions (frontend AGENTS.md, "Supported browsers"); the moment ends at navigation-end.
- [Chaining similar loads lets a burst of taps queue several RPCs] → Each load is one `ListSimilar` call; the field's capacity rule still bounds what is added.
- [Optimistic unfollow shows the artist gone before the server agrees] → Rolled back on failure, like follow; the callers (My Artists, the concert page) keep their own error handling of the rethrown error.
