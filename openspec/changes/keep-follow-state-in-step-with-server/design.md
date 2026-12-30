## Context

See proposal.md for the motivation. `FollowStore` (`frontend/src/services/follow-store.ts`) holds the fan's follows in two observable fields, `followedArtists` and `hypeByArtist`. Three facts about it cause all six cases of liverty-music/frontend#1448:

- `listFollowed()` replaces both fields with whatever `FollowService.List` answers, without knowing which calls ran meanwhile.
- `follow()` rolls back to a copy of the whole list.
- My Artists keeps its own copy of the list, removes artists from it and sends failed calls a second time itself, so between the two attempts the store believes the fan's choice is over.

`TicketJourneyStore` handles the same race by counting writes: an answer that was asked for before a write is dropped as a whole. That protects the write, and loses every other status when it was the first load.

The other stores were checked for the same cause on 2026-12-30. `NotificationStore` reads its list again after each write. `PurchasedTicketStore`, `FollowPlanStore` and `UserStore` can take an answer after sign-out, but keep it in memory only, and the sign-out redirect reloads the page. They stay as they are.

## Goals / Non-Goals

**Goals:**

- One place decides what the fan's follows are, from the server's answers and the fan's unfinished choices.
- That logic can be tested without RPC, storage or Aurelia.

**Non-Goals:**

- A call that fails without telling whether the server stored it (a timeout) is treated as refused, as today. The next follow list corrects it.
- Changes made on another device appear with the next follow list, as today.
- The 5 seconds in which My Artists offers Undo stay a matter of that screen: the unfollow is not sent yet, and other screens still show the artist.

## Decisions

### 1. The state is derived: the server's state plus the unfinished choices

A new class `ServerBackedMap<K, V>` (`src/services/server-backed-map.ts`), without I/O, holds:

- **confirmed**: the last known server state, a `Map` in the server's order.
- **pending**: the fan's choices that are not answered yet, in order. A choice is a function that changes one key of a map.
- **saved during a read**: the accepted choices a running read may not contain yet.

Its value is always *confirmed*, with every *pending* choice applied in order. Four operations change it:

| Operation | Effect |
|---|---|
| a choice starts | it joins *pending* |
| a choice is accepted | it leaves *pending* and is applied to *confirmed*; it is also remembered while a read is running |
| a choice is refused | it leaves *pending*; nothing else changes |
| a read is answered | *confirmed* becomes the answer, with the choices accepted since the read began applied again; an answer to a read that began before the last applied one is dropped |

Applying an accepted choice twice changes nothing, because each choice sets a state (followed, not followed, a level). So it does not matter whether the server built its answer before or after it stored the choice.

`FollowStore` uses it with the artist id as key and `FollowedArtist` (artist and hype level) as value, and assigns three observable fields from it after each operation, each replaced as a whole: `follows` (the map itself, new, for the screens that need artist and level together), `followedArtists` and `hypeByArtist`. The screens that watch the last two do not change.

The reading methods (`listFollowed`, `ensureLoaded`) wait for the answer, apply it and return nothing, so no caller can show the bare answer, or a value that a choice made since has outdated; `getFollowedArtistMap` goes away. Timetable, its ticket picker and Plan read `follows` instead, and would otherwise show the old level or a wrong count while a choice is being saved. Timetable waits for the follow list, the ticket statuses and the concerts together, and takes the levels and the statuses from their stores once all have arrived: one changed while the concerts were still loading is then drawn too. A reopened Timetable first paints what its last visit drew (`ConcertStore.rendered`); `FollowStore` drops that drawing whenever the follows it shows change, at the start of a choice and when one is refused included, and the statuses are stamped on it again. A screen that builds something once from these values (the ticket picker, the shared line-up) keeps what it built. A new follow enters with `DEFAULT_HYPE`, the level the server gives it; until now a level was missing until the next read. When the answer to a read already holds the artist, its level stays.

*Alternatives:* counting writes as `TicketJourneyStore` does loses the rest of the answer. Reading the list again after every write costs a call per follow and shows the old state until it arrives.

The follow list kept on the device for the next start (Discovery's seeds) is *confirmed* alone, because the server may still refuse a pending choice. It is written when a read is answered and when a choice is accepted, and not before the first read, when only a part of the follows is known.

### 2. Calls about one artist run one after another

`FollowStore` keeps one queue per artist id. Follow, Unfollow, SetHype and the calls of the merge go through it, so two calls about one artist are never in flight together, and calls about different artists still run in parallel. Without the queue, the server may handle Away and Nearby in the opposite order, and no client state could be right.

### 3. The second attempt moves from My Artists into `FollowStore`

`unfollow` and `setHype` get an option that asks for one second attempt; only My Artists sets it, so the number of calls stays as its spec says. The choice stays *pending* across both attempts.

When any attempt fails while a later choice that replaces it is pending, no further attempt is sent, and `follow`, `unfollow` and `setHype` resolve to `superseded` instead of failing. A follow or an unfollow replaces every earlier choice about the artist; a level replaces only an earlier level, because it depends on the follow it was picked on. So a refused follow still reports its failure, takes the levels picked on it with it, and those are not sent (`partial` choices of `ServerBackedMap`). This covers a later choice made while the second attempt is already under way. The caller then shows neither the success nor the failure message; only the last choice can report a failure. A call that ends after the fan signed out resolves to `superseded` too, and one still waiting in the queue at sign-out is not sent.

The concert detail sheet offers to widen a level and says what the current one pushes. The store shows the widened level at once, so the sheet keeps its notice as it is until the level is saved; a refused one leaves it unchanged.

### 4. My Artists and Plan show the store's list

The rows are built in one method from the store's value, minus the artist whose Undo is still offered, and rebuilt when the store's fields change. The screen's own copy of the levels (`prevHypes`), its rollback of the list and of the level, and its retry code go away. Values shown: artist and level, both from `FollowService.List` (`artists[].artist`, `artists[].hype`). Row objects are kept per artist id, so a rebuilt list does not replay the enter animation.

One rollback stays in the screen: whether the fan keeps an artist off the tier list image is stored on the device, not in `FollowStore`. My Artists remembers, per artist, whether it was kept off before the first move that is not saved yet. It puts that back when the last move is refused, and forgets it when a move is saved (`keptOffBeforeMove`).

Plan takes its follow count and the artists of its keep picker from the store instead of a copy made on opening, so they follow a choice that is refused later; a selected artist who is no longer followed is neither counted nor kept. It no longer waits for the merge to count again (`guestMergeInProgress` goes away), because each artist the merge follows appears in the store at once.

### 5. Guest data

- An accepted signed-in Unfollow or SetHype removes the artist from the guest follows on the device. An accepted Follow does not: the guest's level may still have to be set.
- Before each call, the merge checks that the artist is still among the guest follows.
- The merge's accepted calls are applied to *confirmed*, so merged artists show without a read.

### 6. Sign-out starts a new session

`clear()` replaces the `ServerBackedMap` and the queues with empty ones. An answer belongs to the instance its call started with, so a late one changes an object nobody reads. The writes outside it (the follow list and the guest-merge receipt on the device) check that the session is still the current one; dropping the concert cache needs no check, because it only makes the next read ask again. The merge checks the same before each call.

### 7. `TicketJourneyStore` uses the same class

Key: event id; value: `JourneyStatus`. A status shows only after the server accepts it (its existing requirement), so this store starts a choice and accepts it in one step. `writeGeneration` goes away.

### 8. Release

- **Preview: no.** No screen changes its look, and unit and E2E tests can hold back any answer, which a person on the preview cannot.
- **Approval before archive: no.** The change stores nothing new and alters neither the UI nor payments or sign-in.

## Risks / Trade-offs

- [A queue holds a call behind one that hangs] → every RPC already ends at the client's time limit (`rpcTimeoutMs`); only calls about the same artist wait.
- [An order of events nobody thought of] → besides one test per case, a test runs many random orders of reads, choices, refusals and sign-outs against a simulated server with a fixed seed, and compares the store with that server once all calls are answered.
- [My Artists' animations change when its rows come from the store] → the existing stories and E2E tests of the removal, Undo and the Tier view stay unchanged and must pass.

## Migration Plan

One frontend release. Nothing stored on the device changes its format, so going back to the previous release needs no step.
