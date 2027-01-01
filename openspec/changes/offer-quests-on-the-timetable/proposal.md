## Why

The app asks fans for their next step with a prompt card at the top of the Timetable and with a celebration plus dialog right after sign-up. Both read as interruptions, ask only for sign-up, push or install, and never invite a fan to follow more artists, set a ticket journey or hype level, or share. Paper drink-ticket-shaped cards mixed among the concert cards can offer all of these one at a time, when the fan is curious enough to tap.

## What Changes

- Add eight Quests (follow, sign-up, install, push, journey, hype, share-tier-list, share-lineup) and the quest ticket that offers them in empty lanes of the Timetable.
- **BREAKING** Remove the Timetable's prompt card (My Artists keeps its prompt card).
- **BREAKING** Remove the post-signup celebration and post-signup dialog.
- `FollowService.List` returns who set each hype level, so hype is done only when the fan chose one.
- Analytics: `quest.ticket.shown`, `quest.ticket.opened`, `quest.ticket.declined`, `quest.completed`; `quest_ticket` as a place or source of existing install, permission and sign-up events.

## Capabilities

### New Capabilities
- `components/entity/quest`: the eight Quests, their priority, when each is open and done
- `components/infrastructure/fan/web/global/quest-ticket`: placement, opening, motion, sound, texts and completion of the tickets
- `stories/complete-a-quest`: a fan does a Quest from its ticket

### Modified Capabilities
- `components/usecase/follow/list`: List says who set each hype level
- `components/infrastructure/fan/web/global/prompt-card`: My Artists only
- `components/infrastructure/fan/web/global/post-signup-dialog`: removed
- `components/infrastructure/fan/web/global/celebration-overlay`: no post-signup tier; confetti moves to the first-launch celebration
- `components/infrastructure/fan/web/global/notification-prompt`, `home-screen-install`, `guide-moment`, `ui-primitives`, `timetable-grid`: the quest tickets take the dialog's and card's places
- `components/infrastructure/fan/web/route/timetable`: no prompt card
- `stories/sign-up-or-sign-in`, `stories/track-ticket-journey`, `stories/open-a-shared-event-link`: same, in their scenarios

`components/entity/follow` is unchanged: its `hype set by` attribute and `Follow.ListByUser` already carry the value.

## Impact

- `specification`: `proto/liverty_music/entity/v1/follow.proto` (`FollowedArtist.hype_set_by`), `docs/analytics/event-catalog.md`, a Release for BSR generation.
- `backend`: the Follow mapper returns `hype_set_by`.
- `frontend`: new ticket component on the Timetable; removal of the post-signup dialog and the Timetable prompt card; follow store keeps `hypeSetBy` for signed-in fans; a `stamp` paper sound; Dela Gothic One loaded from Google Fonts.
- No database migration and no `cloud-provisioning` change.
