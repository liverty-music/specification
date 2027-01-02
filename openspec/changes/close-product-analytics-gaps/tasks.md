# Tasks

## 1. specification: catalogue and query

- [x] 1.1 Update `docs/analytics/event-catalog.md` from design.md "Events": add `follow_plan.changed`, `artist.unfollow.guest` and `artist.hype_change.guest`; update `quest.completed`, `concert.detail.viewed`, `notification.opened`, `share.preview.opened`, `timetable.shared`, `tier.shared` and `app.shared`, each with its spec requirement and, where a meaning changes, "from the release of `close-product-analytics-gaps`". Done when `python3 scripts/analytics-drift.py` still parses the table and the pull request is merged
- [x] 1.2 Add a section "The screen of a server event" to `docs/analytics/event-catalog.md`: why the backend's events carry no screen, the HogQL query (last `$pageview` of the person, with merged guest follows told apart through `artist.follow.guest`), and that Discovery's two views share one address. Done when the query, copied from the document, runs in PostHog and returns the screens of the last 30 days

## 2. backend: plan changes (components/entity/follow-plan/upsert, components/infrastructure/backend/process/product-analytics)

- [x] 2.1 Add the subject `FOLLOW_PLAN.changed`, `*entity.FollowPlan` to the announced types and the `AnnouncementEncoder`, and make `FollowPlanRepository.Upsert` announce a changed tier, status or next tier with the fan in `About`; document it under `# Announces`. Verify with one repository test per scenario of "Upsert announces a change of the plan", annotated with `@spec`
- [x] 2.2 Add `HandleFollowPlanChanged`, the constant `follow_plan.changed` and the receiver `track-follow-plan-changed` on the queue `analytics`. Verify with one test per scenario of "A change of a fan's plan is recorded", including that no amount, provider id or kept artist id is forwarded, and that `TestReceivers_CoverEveryEvent` passes
- [x] 2.3 Release the backend (v1.216.0) and verify in production that the workflow worker rolled out without errors
- [ ] 2.4 Find one `follow_plan.changed` in PostHog after a plan change of the owner's account in production. Production charges real money since 2026-12-26 and the Sandbox E2E runs against a CI database, so this is the owner's step; scheduling a smaller plan and taking it back changes the next tier and costs nothing

## 3. frontend: events of the app

- [x] 3.1 Concert page (route/concert): send `concert.detail.viewed` with `source` `concert_page` when the page shows an Event. Verify with one unit test per scenario of "Opening the Concert page is recorded"
- [x] 3.2 Notifications (route/notifications, global/service-worker): keep the Notification's type in the app's entity, send `notification.opened` from the center, and add `source` to both senders. Verify with one unit test per scenario of the two requirements, and by opening an item in `e2e/functional/notification-center.spec.ts`
- [x] 3.3 Guests (global/analytics): send `artist.unfollow.guest` and `artist.hype_change.guest` from the follow store. Verify with one unit test per scenario of "A guest's unfollows and hype changes are recorded"
- [x] 3.4 Shares (global/share-preview, route/my-artists, route/timetable, route/settings): send the outcome `failed` from the tier list, live lineup and app shares, add `screen` to `timetable.shared` and `share.preview.opened`, and send the preview event when the picking screen shows its poster. Verify with one unit test per added scenario, and check every other caller of `navigator.share` and `shareFile` for the same gap

## 4. frontend: completed Quests (global/quest-ticket)

- [x] 4.1 Keep the open Quests and their opened tickets on the device for each fan, and send `quest.completed` with `ticket_opened` from the quest board instead of from the stamp; judge push only once the registration is read. Verify with one unit test per scenario of "A completed Quest is reported once" and "A new account completes only the sign-up Quest"
- [x] 4.2 Extend `e2e/functional/quest-ticket.spec.ts` so that a Quest done without opening its ticket sends one `quest.completed`, a stamped one sends one, and with analytics off none is sent. Verify that the spec passes in Chromium and WebKit
- [ ] 4.3 Release the frontend. Verify in production with a test account: open a Concert page and an item in the notification center, complete a Quest without its ticket, and find `concert.detail.viewed` (`concert_page`), `notification.opened` (`notification_center`) and one `quest.completed` (`ticket_opened` false) in PostHog

## 5. cloud-provisioning: runbook of the North Star

- [ ] 5.1 Say in `docs/runbooks/analytics-dashboards.md`, "North Star", that from the frontend release of task 4.3 the insight also counts openings from the notification center, and that `source` tells them apart. Done when the pull request is merged and names that release

## 6. specification: close-out

- [x] 6.1 Add the events table with FollowPlan.Changed (announced by FollowPlan.Upsert, carries the FollowPlan as stored) to the Purpose of `components/entity/follow-plan`. Verify with `openspec validate --specs --strict`
- [ ] 6.2 Start the `analytics-drift` workflow by hand once both releases have sent events. Verify that it reports none of this change's events as unlisted
