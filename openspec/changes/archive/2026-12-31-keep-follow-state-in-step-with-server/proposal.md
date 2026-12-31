## Why

A signed-in fan can see an artist they unfollowed, miss one they just followed, or see an old hype level, and in one case the app follows an artist again on the server that the fan had unfollowed (liverty-music/frontend#1448). It happens when the follow list is read while a follow, an unfollow or a hype level is being saved: many screens read the list, and each answer replaces everything the app knows, whatever was saved meanwhile.

## What Changes

- A follow, an unfollow and a hype level show on every screen from the moment the fan chooses them. No follow list that arrives while they are being saved, or that was asked for before they were saved, takes them back.
- A refused choice takes back only itself. Today a refused follow also removes every artist followed after it.
- Choices about the same artist reach the server in the order the fan made them, and a failed choice is not sent a second time once the fan has made a later one about that artist.
- An unfollow or a hype level saved while signed in wins over guest data still waiting on the device, so the next start neither follows the artist again nor restores the guest's level.
- A follow list that arrives after sign-out is dropped, on the screen and on the device, and the merge of guest data ends at sign-out.
- Ticket journey statuses have a fault with the same cause: a status saved while the first status list is loading makes the app drop that whole list, so every other concert shows no status until the next load. The list is kept, with the saved status on top.

No screen and no fan action is added, so no analytics event is needed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `stories/follow-an-artist`: adds what every screen shows while and after a follow or an unfollow is saved, and after sign-out.
- `stories/set-hype-for-an-artist`: adds the same for a hype level, and the order in which levels are saved.
- `stories/merge-guest-data-on-signup`: adds that a signed-in choice wins over waiting guest data, that merged artists show without another read, and that the merge ends at sign-out.
- `stories/track-ticket-journey`: adds that a status saved during a load leaves the other loaded statuses in place.

The usecases behind them (`FollowUseCase.Follow`, `Unfollow`, `SetHype`, `List` and the `TicketJourneyUseCase` methods) are unchanged: the server already stores and returns the right state.

## Impact

- frontend only: `FollowStore`, `TicketJourneyStore`, the My Artists screen and their tests. No RPC, schema or infrastructure change.
- `withstand-launch-traffic-spike` adds the requirement "A failed unfollow is tried once more" to My Artists. This change keeps that second attempt and moves it from the screen into `FollowStore`, so the two do not conflict.
