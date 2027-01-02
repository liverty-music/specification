## Why

Product analytics misses actions that decide whether the fan app works for fans. Nothing says that a fan started, lost or is about to lose a paid follow plan, a Quest counts as completed only when its stamp plays in the same session, a share that fails leaves no trace, and opening a notification from the notification center is invisible. The figures have to be right before the public launch brings the first fans.

## What Changes

- **Paid follow plan**: every change of a fan's tier, next tier or payment status is recorded as `follow_plan.changed`. Today only the button press is (`follow_plan.chosen`).
- **Quests**: `quest.completed` is sent once when a Quest the fan had open is done, whether or not the fan opened its ticket, and says which of the two it was.
- **Shares**: a tier list, live lineup or app share that fails is reported with the outcome `failed`. A live lineup share says which screen it came from, and the poster on the picking screen counts as an opened preview.
- **Concert page**: opening it sends `concert.detail.viewed`, as opening the concert sheet does.
- **Notification center**: opening a notification there sends `notification.opened`, which now says whether it was opened from the push or from the center.
- **Guests**: an unfollow (`artist.unfollow.guest`) and a hype level change (`artist.hype_change.guest`) of a guest are recorded. The backend already reports those of a signed-in fan.
- **The screen of a server event**: no event changes. The last `$pageview` of the same person already says on which screen a signed-in fan followed an artist or changed a ticket journey; the analytics documents get the query.

Not in this change: the ticket features (checkout, lottery, resale, the Tickets screen), which no fan uses yet, and filters, language changes, sign-out and passkeys, whose numbers would change no decision now.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `components/entity/follow-plan` (Purpose): gets its events table with FollowPlan.Changed. Its requirements do not change.
- `components/entity/follow-plan/upsert`: announces a changed plan.
- `components/infrastructure/backend/process/product-analytics`: a changed plan is recorded.
- `components/infrastructure/fan/web/global/analytics`: a guest's unfollows and hype changes are recorded.
- `components/infrastructure/fan/web/global/quest-ticket`: when a completed Quest is reported.
- `components/infrastructure/fan/web/global/share-preview`: a failed share is reported, and a preview and a share name their screen.
- `components/infrastructure/fan/web/global/service-worker`: an opened push says that it is one.
- `components/infrastructure/fan/web/route/concert`: opening the page is recorded.
- `components/infrastructure/fan/web/route/notifications`: opening a notification is recorded.
- `components/infrastructure/fan/web/route/my-artists`: a failed tier list share is reported.
- `components/infrastructure/fan/web/route/timetable`: the share names its screen, and the picking screen's poster is reported.
- `components/infrastructure/fan/web/route/settings`: a failed app share is reported.

`components/usecase/follow-plan/sync` is unchanged: it stores the plan through FollowPlan.Upsert as before, and the announcement is part of that behavior.

## Impact

- **specification**: `docs/analytics/event-catalog.md` (two new guest events, one new backend event, new properties) and the query for the screen of a server event. No proto change: the announcement carries the existing `FollowPlan` message.
- **backend**: `FollowPlanRepository.Upsert`, the subject `FOLLOW_PLAN.changed` and its analytics receiver. No migration.
- **frontend**: the quest board, the share controls, the Concert page, the notification center, the service worker and the follow store.
- **cloud-provisioning**: the runbook `docs/runbooks/analytics-dashboards.md` only. The North Star counts fans who opened a new-concert notification, so it starts to count those who open it from the notification center, and the runbook says from which release.
