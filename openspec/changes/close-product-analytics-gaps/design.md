## Context

See proposal.md for the motivation. What shapes the approach:

- **The backend already announces stored changes.** A repository announces in the transaction of the change, and a `track-*` receiver of the workflow worker forwards it to PostHog with the announcement id as the event's UUID (backend `AGENTS.md`, "Announcements"). `FollowPlanRepository.Upsert` is the only writer of the tier, the status and the next tier. It announces nothing today.
- **The quest board judges a Quest only on the Timetable**, from what the app knows there (`quest-board.ts`). `quest.completed` is tied to the stamp, which needs the ticket to have been opened in the same browser session.
- **Page views already carry the screen.** The fan app sends `$pageview` on every arrival on a screen, and PostHog joins it to the server's events by person.

## Goals / Non-Goals

**Goals:**

- One event for each question, sent where the fact is known: the backend for a stored change, the app for what only the device sees.
- A figure that existing events can answer gets a query, not a new event.

**Non-Goals:**

- The ticket features, including the share of a ticket image, which has the same gap as the other shares.
- Renewals and revenue. A renewal changes neither tier, status nor next tier, and the payment provider and the database hold the amounts.
- When a share Quest is done. Pressing share completes it even when nothing is posted (`components/entity/quest`); the share events carry the outcome.

## Events

| Event | Sent by | Properties | New or changed |
| --- | --- | --- | --- |
| `follow_plan.changed` | backend | `tier`, `status` (`active`, `payment_failed`), `next_tier?`, `trace_id?` | new |
| `artist.unfollow.guest` | frontend | `artist_id`, `followed_count`, `trace_id?` | new |
| `artist.hype_change.guest` | frontend | `artist_id`, `hype`, `trace_id?` | new |
| `quest.completed` | frontend | `quest`, `ticket_opened`, `trace_id?` | sent once at completion; `ticket_opened` is new |
| `concert.detail.viewed` | frontend | as today | `source` gets `concert_page` |
| `notification.opened` | frontend | as today, and `source` (`push`, `notification_center`) | `source` is new; an event without it is a push |
| `share.preview.opened` | frontend | as today, and `screen` (`timetable`, `timetable_pick`) | `screen` is new |
| `timetable.shared` | frontend | as today, and `screen` | `screen` is new; `outcome` gets `failed` |
| `tier.shared`, `app.shared` | frontend | as today | `outcome` gets `failed` |

## Decisions

### One event for every change of a plan

`FollowPlan.Changed` has the subject `FOLLOW_PLAN.changed`, one receiver `track-follow-plan-changed` and the PostHog name `follow_plan.changed`. An event is split by state only where a receiver treats the states differently, and here none does.

The event carries the plan as it is now, not the plan before, as hype and ticket journey events do. The questions read from it:

| Question | Filter |
| --- | --- |
| Who started to pay | the first event of a person with `tier` `hall` or `arena` |
| Who stopped the renewal | `next_tier` = `live_house` |
| Whose plan ended | `tier` = `live_house` |
| Whose payment failed | `status` = `payment_failed` |
| Upgrade or downgrade | compare with the person's previous event |

*Alternative: `previous_tier` on the event.* It would save one comparison, and be the only event that carries the state before.

The payload is the existing `entity/v1` `FollowPlan` message. It has no user id, so the announcement names the fan in `About`, as `SERIES_IMAGE.uploaded` names its Series. The receiver forwards the three fields above and nothing else of the plan.

### Upsert compares under the lock it already takes

`Upsert` locks the `users` row of the fan (`followPlanUserLockQuery`) before it writes, and every `Upsert` for the fan takes the same lock. `SetKeptArtists` does not take it, but it writes none of the three compared values. It reads the stored tier, status and next tier after the lock and before the write, so no other write falls between the comparison and the store. A repeated Sync stores the same values and announces nothing. Only the workflow worker writes plans, and its database role may already call `app.record_announcements`: no migration.

Deleting an account deletes its plan without an announcement. `account.deleted` records that.

### The quest board keeps what it saw open, for each fan

The board keeps one finding for each Quest in `localStorage`: `open` (can be done and is not), `opened` (the same, and the fan opened its ticket since) or `done`. When a Quest found `open` or `opened` is done, the finding becomes `done` and the event is sent. `done` is final. This gives the three properties the spec asks for:

- an old fan on a new device sends nothing, because the first finding of a Quest already done is `done`;
- the event is sent once, because the finding is saved as `done` before the event is sent, and a Quest the fan undoes and does again stays `done`;
- a Quest done outside the Timetable, or in a later session, counts at the next visit to the Timetable.

The event's time is therefore the visit, not the action. The action has its own event (`follow.created`, `pwa.install.answered`, `push_subscription.subscribed`, ...).

The findings are kept with whether they were made for a guest or for a signed-in fan. When the board finds the other one, it starts from nothing, and a sign-out removes them. Otherwise a fan who signs in on a new device would complete, in one moment, everything the account did long ago. One finding is carried over: `sign-up`, and only when the sign-in created the account. The user store knows this, because it calls `UserService.Create` only after `Get` found no User, and says so in `UserLoaded`. An account is created once, so signing out and in again never repeats the event. The cost is small: a guest who follows a fifth artist and signs up before seeing the Timetable again is not counted for `follow`.

While a signed-in fan's guest follows are still being merged into the account, the board judges nothing: the account's number of followed artists would pass through "not done" and then complete the follow Quest.

The push Quest is judged only once the browser's registration has been read. Before that the board assumes an allowed browser is registered, which would count a permission without a subscription.

The stamp keeps its own rule (`store.opened`, for the session) and no longer sends the event.

*Alternative: derive completion from the action events.* It works for most kinds, but `follow` needs a count of five over two event names, and the share kinds are done by a press that no event records when the share fails to start.

### A failed share is an outcome, not an event of its own

Each share control already sends one event when the share ends. The `catch` branch sends the same event with `failed`, as `concert.shared` does, so the outcomes of one share always add up to the presses.

### The Concert page sends the sheet's event

`concert.detail.viewed` answers "who looked at a concert", whichever surface showed it. The page sends it when its state becomes ready, with `source` `concert_page` and the performer shown first as `artist_id`. `$pageview` alone could not tell a page that showed the concert from one that said it does not exist.

### `notification.opened` covers both places

A `source` tells the push from the notification center. The North Star ("fans who opened a new-concert notification") has no filter on it and so counts both, which is what its name says. A click-through rate of pushes filters on `source` other than `notification_center`. The center's event needs the Notification's type in the form the push carries (`new_concerts`), which the app's `Notification` does not keep yet: the mapper adds it from the response's `type` (`NotificationService.List`).

### The screen of a server event comes from the page view

No event gets a new property for the screen a signed-in fan acted on. The last `$pageview` of the same person before the event names it. On 30 days of production data (2027-01-02) this resolves 66 of 72 `follow.created` events: 27 were guest follows merged at sign-in, which `artist.follow.guest` with the same artist identifies and already names with a source, 24 were made on `/timetable` and 15 on `/discovery`. The other 6 came from persons without any page view. All 14 `ticket_journey.status_changed` events resolve, to `/timetable` or `/timetable/pick`.

It also answers for events of the past, and adds no contract between the app and the backend.

*Alternatives considered:*

- *A `source` field on the follow and journey requests*: a request would carry a value no entity has, and each later RPC would need its own.
- *A header with the current screen on every request*: one rule for all RPCs, but it passes a value from the client through the announcements to PostHog that PostHog already has.

The query cannot tell Discovery's artist bubbles from its Concerts view, which share one address. If that becomes a question, it needs a property of its own.

## Risks / Trade-offs

- [`quest.completed` changes its meaning at the release] → the catalogue names the release; `ticket_opened` = true comes closest to the old meaning. There are no fans' figures to keep yet.
- [The North Star rises when the center's openings start to count] → the catalogue and the runbook of the insight (cloud-provisioning `docs/runbooks/analytics-dashboards.md`, "North Star") say from which release.
- [The fan app's Analytics setting does not stop the backend's events, and `follow_plan.changed` is one more of them] → not made here, and not solved here: see Open Questions.

## Migration Plan

1. specification: the catalogue rows and the query merge first; the CI of the code repositories checks event names against them.
2. backend: release. The event starts with the first plan change after it.
3. frontend: release. It does not depend on the backend's.

Both releases go **straight to production, without a preview**: no screen changes, and unit tests and the functional E2E check every event. Rolling back a release stops its events and harms nothing else.

## Open Questions

- The Privacy Policy and Settings say that turning 「利用状況を共有する」 off withdraws the consent to usage analytics. The setting lives on the device, and the backend keeps sending the events of stored changes (`follow.created`, `ticket_journey.status_changed`, ...) for that fan. The owner decides how to close this; it changes what the setting does and not which events exist, so it does not change this plan.
