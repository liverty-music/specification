## Context

See proposal.md for the motivation. Read in the frontend at `8245968f` on 2027-01-01. The four failures of task 2.1 were then reproduced in a browser, and they behaved as read here.

- `AuthService.signOut`, `signOutLocally`, `prepareForcedReauth` and the account switch in `handleCallback` publish `SignedOut`, and each store clears itself. A rejection while the app starts (`renewOnce`) removes the stored session and publishes nothing. Because the stored session is gone, the next sign-in cannot tell that the account changed either.
- No subscriber of `SignedOut` touches push. `PushService.resolvePushState` subscribes whenever the permission is granted and the browser has no subscription, for guests too.
- `FollowStore` reads `guest.followedArtists` once and writes the whole list on each change. `ConsentService` does the same with both purposes.
- `SignInCallbackRoute` is the only place that asks for the merge. When `ensureLoaded` throws there, the fan is sent on to the Timetable without a word.

## Goals / Non-Goals

**Goals:** one path for every end of a session; storage that several tabs can write; no silent failure of the account.

**Non-Goals:**

- A notice for old browsers. The frontend supports the latest Chrome and Safari only and forbids version branches (`AGENTS.md`).
- Values of a guest that another tab may show late (home area, display name). Nothing is lost there.
- Clearing what a guest may see anyway (the app's files, the public configuration).

## Decisions

### 1. One `endSession` in AuthService

`AuthService.endSession(reason)` publishes `SignedOut`, waits for push to end (at most 3 seconds), and removes the stored session when it is still the one that ended. Sign-out, forced logout, account switch, deleted account and the rejection at the start all call it; what differs is only the navigation afterwards. At an account switch the stored session is already the new fan's (`signinCallback` replaces it before the app can compare the two), so it stays, and the new fan's stores load only after `endSession` has finished. At the start it runs after the stores that clear themselves exist, so the implementation makes each of them subscribe before the session is restored.

The stores that are not cleared today subscribe as well: the `analytics` database of the service worker, `checkout:<eventId>` and the unfinished identity verification. `AnalyticsService.reset` returns early while its SDK is not loaded; it then keeps the reset and does it first once the SDK is there.

Alternatives: tag the data with the account and clear it only for another one. That keeps a fan's tickets after a rejected session, but it makes a second rule beside "a forced logout cleans up like a sign-out", and the data of a fan who never returns would stay.

### 2. Other tabs learn of it by the `storage` event

A tab that sees the stored session removed, or replaced by one of another account (another `sub`), publishes `SignedOut` itself and then loads the app again. It also loads again when a session appears in a tab that had none. A route keeps what it read for itself, so clearing the stores alone would leave the ended session's data on the screen; and a rejection of a lapsed session followed by another sign-in reaches a tab as a removal and then an appearance, not as a replacement. After a replacement, such a tab forgets only what it holds itself: the tab that signed in has cleared the ended account's data, and what the device keeps may already be the next account's (the device's key for the door, for one), which a tab that hears of it late would remove. Without this, its next request would carry the new fan's token, because `getAccessToken` takes the stored one. A renewed token of the same account changes nothing. Each write of the ticket store checks that the session is still the one it loaded for. The event is sent to every other document of the same origin and needs no library.

### 3. Push

- `PushService.end()` calls `PushSubscriptionService.Delete` at a sign-out only, the one end with a token the backend accepts: a rejected or expired session has none (and a call made while a rejection is handled would wait for the renewal that is ending the session), and at an account switch the stored token is the new fan's. It calls `unsubscribe()` at every end, each with its own failure. Once the browser has unsubscribed, "the user agent MUST NOT deliver any further push messages" (W3C Push API, `unsubscribe()`). A row that stays on the server goes at the next send, when the push service answers that the address is gone.
- Push recovery (`resolvePushState`) runs when the User is loaded. Without a User it neither subscribes nor registers anything: it reports the browser's subscription, or `off`.
- A registration that the end of the session cuts off leaves no subscription in the browser, whichever step it had reached, and ends in a `SessionEndedError`. Settings, the offers of push and the quest ticket say nothing then: the person who sees the screen is no longer the fan who asked.
- The choice "off on this browser" is one key in local storage, set by the toggle and removed by turning it on or by `endSession`.

Alternative: let the service worker drop messages of another account. It cannot know who is signed in, and browsers require a visible notification for a message.

### 4. Guest follows and consent: read, change, write

Each change reads the stored value, changes it and writes it, in one synchronous step, and every tab reads again on the `storage` event. The HTML standard warns that local storage has no lock; between two synchronous steps of two tabs a change could still be lost, which a person cannot produce by hand.

Alternative: Web Locks. They make every follow asynchronous for a gap nobody can hit.

The merge is different: every tab loads the User after a sign-in, and a merge takes several requests, so two tabs would both send it. It holds a Web Lock, and the tab that waited finds the follows gone and the merge receipt written.

### 5. The account

`UserStore` reports the first time a User is loaded in a session. The identification for analytics, the merge and the language move from the callback to that report. The comment in `guest-migration-requested.ts` keeps the request out of `ensureLoaded`, because that runs at the start and on route loads too; the report fires only once per session, and the merge keeps its receipt per account, so a repeated request does nothing. The end of onboarding stays in the sign-in callback, not at the first load: the specs tie it to a sign-in, so a start with a kept session must not end it, and a sign-in whose User fails to load must. A write that returns the User counts as a load too, and an answer that arrives after its session ended is dropped.

The boot task that reconciled leftover guest follows is removed: the first load now covers it, and its rule (a receipt with follows left over clears them without sending them again) is part of the merge. A merge that failed is retried at the next page load of each tab instead of once per tab.

Whether a sign-out clears the guest follows is decided by a mark on the device (`guest.accountLoaded`), set when the merge is asked for: it has to survive a restart between the load and the sign-out.

`UserStore` keeps the state of the last load (loading, loaded, failed with its kind). The notice reads it; it calls `ensureLoaded` again. Nothing on it comes from an RPC. For an account that cannot be created it names only the follows as kept, because its one way on is a sign-out, and every sign-out removes the home area and the display name so that the next person on the device does not get them.

An account that can never be loaded leaves only the sign-out. The guest's follows then stay on the device, because they were never merged and belong to the person who tries again with the right account.

The merge runs beside the screen that is open, usually the Timetable, which would otherwise keep a list read before the last `Follow` for up to 24 hours. `FollowStore.merges` counts the merges that sent a follow; the Timetable observes it and reads again. Another tab may send the follows instead; a signed-in tab learns of it by the `storage` event of `guest.followedArtists` and counts it, too. An event would be missed by a Timetable that is loaded but not yet attached; a count can be compared. After a successful "Try again" the notice opens the current screen again, because any screen, not only the Timetable, may have failed without the User.

### 6. Analytics event

`account.load_failed`, sent by the frontend, with `error_kind` (unavailable, already_exists, failed_precondition, other) and `during` (sign_in, start).

### 7. Delivery

- **Preview:** no, the owner's decision of 2027-01-01. Playwright runs every end of a session in a local build, and after the release a test account signs in and out in production, where the server's push subscriptions show whether notifications ended (task 7.2).
- **Approval before archive:** yes, because the change alters sign-in and sign-out and is not approved on a preview.

## Risks / Trade-offs

- [A fan whose session is rejected loses the saved tickets and the device's key for the door] → Both come back at the next sign-in, which needs a network. An offline start does not reject a session.
- [Waiting for push delays a sign-out] → At most 3 seconds; the sign-out then goes on.
- [The device's push address changes at each sign-in] → The sign-out removes the old row with `PushSubscriptionService.Delete`. When that fails, the row goes at the next send, because the push service reports the browser gone (`PushSubscription.DeleteGone`). The change `limit-what-one-caller-can-cause` (specification#1842) adds a maximum of 10 per fan.

## Migration Plan

One release of the fan web app, straight to production. A fan who turned notifications off before it is subscribed once more at most, as today, and stays off after turning them off again. Rollback: the previous release ignores the new key.

## Production check

Release v1.224.0, 2027-01-02, the E2E test fan in Chrome against production; the rows are the fan's `push_subscriptions`.

| Step | Browser | Rows of this browser |
|---|---|---|
| signed in, notifications on | subscribed | 1 |
| signed out | not subscribed | 0 |
| signed in again, no prompt | a new subscription | 1, the new one |
| notifications turned off, page loaded again | not subscribed | 0 |

The Tickets screen opened for the signed-in fan, and PostHog had no exception in the 3 hours after the release.

Release v1.225.0, 2027-01-02, for task 6.5: a guest followed one artist on Discovery and signed in with the E2E test fan. The merge sent the follow, and the Timetable it opened on showed the artist's concerts without a reload. In production the follow was answered before the concerts were read; the other order is what the two Playwright tests of `merge-guest-data-on-signup.spec.ts` hold back (failing without the fix, passing with it).
