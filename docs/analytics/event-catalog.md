# Analytics Event Catalogue

This document is the single source of truth for every product-analytics event emitted by Liverty Music. It is the authority that frontend and backend event-name constants are reviewed against.

- **Frontend constants**: [`frontend/src/services/analytics-events.ts`](https://github.com/liverty-music/frontend/blob/main/src/services/analytics-events.ts)
- **Backend constants**: [`backend/internal/usecase/analytics_events.go`](https://github.com/liverty-music/backend/blob/main/internal/usecase/analytics_events.go)

Every change that adds, removes, or renames an event MUST update this catalogue. The catalogue entry merges here first, then the code that emits it:

- **In CI**, frontend and backend each fail on an event constant that the [Event catalogue](#event-catalogue) table on this repository's `main` does not list. Only this direction is checked, because an entry exists before its code does.
- **Against production**, the weekly [`analytics-drift`](../../.github/workflows/analytics-drift.yml) workflow compares the events PostHog received with this table and keeps one issue labelled `analytics-drift`: events received but not listed, and `active` events never received in 30 days.

## Naming conventions

- **Event name**: `<domain>.<action>[.<qualifier>][.<outcome>]`, lowercase, dot-separated, snake_case segments. Matches `^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){1,3}$`. The optional qualifier supports four-segment names like `ticket.lottery.entry.submitted`.
- **Property keys**: snake_case, lowercase. Matches `^[a-z][a-z0-9_]*$`. The one exception is `$feature/<flag key>` on the exposure event of an experiment whose variant the app assigns itself: PostHog fixes that name ([feature flag policy](feature-flag-policy.md#experiments-before-sign-in)).
- **Outcomes**: `requested`, `submitted`, `initiated` (frontend intent); `completed`, `accepted`, `rejected`, `failed`, `verified`, `served`, `assigned`, `delivered`, `dismissed`, `opened` (state-confirming).

## PII handling

Properties are classified into three layers. The fan app enforces part of this in code (`components/infrastructure/fan/web/global/analytics` "Sensitive categories never leave the app"):

- **Block**: email, phone, real name, address, exact birth date, payment details, raw IP, ZK proof / commitment values. Never sent.
- **Bucketize**: birth year (decade bucket), signup month, region (prefecture only), ticket price (bucket like `3000-4999`).
- **OK**: opaque domain IDs (`artist_id`, `event_id`, `ticket_id`, `notification_id`, `user_id`), categorical enums (`source`, `action_type`), counts, durations.

## User identity

The `distinct_id` of a signed-in fan's events is the platform-internal `UserId` (UUID), never the Zitadel `sub` claim. Before the sign-in, a fan's events carry a random id of the browser and no property that maps to a real account; the sign-in joins them to the account (requirement "Every sign-up and sign-in is tied to the visitor", which the change `prepare-fan-web-for-public-launch` adds to `components/infrastructure/fan/web/global/analytics`).

## OpenTelemetry bridge

Conversion-critical events MAY include a `trace_id` property carrying the active OTel trace ID at emission time. This is the single permitted bridge between the analytics and observability tools.

## Properties of every page event

Every event that the fan app sends from a page carries the properties below, so the rows of the [Event catalogue](#event-catalogue) do not list them. Events the service worker sends, which run outside any page, carry neither.

| Property | Value | Spec requirement |
| --- | --- | --- |
| `display_mode` | `standalone` (the installed app) or `browser` (a browser tab) | components/infrastructure/fan/web/global/analytics "Events state how the app is running" |
| `release_version` | The release of the app that sent the event, as Settings shows it, such as `v1.214.0`. Absent when the app has no release version, and from events sent before the release of `smooth-first-bubble-field` | components/infrastructure/fan/web/global/analytics "Events state the app's release" |

## Event catalogue

The `Repository` column names the repository whose code emits the event, and `Spec requirement` the requirement an event measures where a spec states one. The `Collection status` column records whether an event is currently collected:

- **active** — has a verified emission call site and fires in production today.
- **dormant** — has a wired (or catalogue-ready) emitter that is inactive only because its feature is deferred or externally blocked; it will begin firing when that feature ships. Dormant rows are NOT collected today but are kept as an honest forward inventory.

Events that were removed (never fired, duplicated another event, or double-counted a signal) are not listed here; they are recorded in the [Removed events](#removed-events) section with the reason for removal.

| Event name | Repository | Domain | Collection status | Properties | Consumers | Spec requirement |
| --- | --- | --- | --- | --- | --- | --- |
| `account.deleted` | frontend | account | active | `trace_id?` | Account churn | components/infrastructure/fan/web/global/analytics "Account deletion is recorded" |
| `account.load_failed` | frontend | account | active | `error_kind`, `during`, `trace_id?` | Sign-ins and starts where the fan's account could not be loaded, sent once per session when the notice is first shown. `error_kind` is `unavailable`, `already_exists`, `failed_precondition` or `other`; `during` is `sign_in` or `start`. | components/infrastructure/fan/web/global/account-load-notice "A failed account load is reported once per session" |
| `app.shared` | frontend | app | active | `outcome`, `trace_id?` | Word of mouth: the app shared from Settings. `outcome` is `completed`, `cancelled`, `copied` or, from the release of `close-product-analytics-gaps`, `failed` | components/infrastructure/fan/web/route/settings "Tell a friend about the app", "A failed share of the app is reported" |
| `artist.follow.guest` | frontend | artist | active | `artist_id`, `followed_count`, `source`, `trace_id?` | Guest funnel from landing to the first follow, by screen. `source` is `discovery`, `concert_page` or `other` | components/infrastructure/fan/web/global/analytics "Guest follows record where they came from" |
| `artist.hype_change.guest` | frontend | artist | active | `artist_id`, `hype`, `trace_id?` | Hype adoption before the sign-up. A guest's change of a level; a signed-in fan's is `follow.hype_changed` | components/infrastructure/fan/web/global/analytics "A guest's unfollows and hype changes are recorded" |
| `artist.unfollow.guest` | frontend | artist | active | `artist_id`, `followed_count`, `trace_id?` | Engagement loss before the sign-up. `followed_count` is the number of artists the guest still follows; a signed-in fan's unfollow is `follow.removed` | components/infrastructure/fan/web/global/analytics "A guest's unfollows and hype changes are recorded" |
| `artist.search` | frontend | artist | active | `query_length`, `result_count`, `trace_id?` | Search quality | — |
| `auth.failed` | frontend | auth | active | `flow`, `failure_kind`, `source`, `trace_id?` | Sign-up and sign-in failures by kind and starting screen. `flow` is `sign_up` or `sign_in`, and `flow` and `source` are `unknown` when the tab kept no record of the start. `failure_kind` is `rejected`, `network`, `state_missing` or `other` | components/infrastructure/fan/web/global/analytics "Failed sign-ins and sign-ups are recorded" |
| `auth.started` | frontend | auth | active | `kind`, `source`, `trace_id?` | Sign-up and sign-in funnel by the screen it started on. Paired with `user.created` / `user.signed_in`. `source` `quest_ticket` is the sign-up quest ticket; `timetable_prompt` is no longer sent from the release of `offer-quests-on-the-timetable` | — |
| `browser_handoff.chosen` | frontend | browser_handoff | active | `choice`, `trace_id?` | Share of visitors who move to their usual browser. `choice` is `open_in_browser` or `continue` | components/infrastructure/fan/web/global/browser-handoff "Handoff choices are recorded" |
| `browser_handoff.shown` | frontend | browser_handoff | active | `app`, `trigger`, `trace_id?` | How many visitors arrive in an in-app browser, by app. `app` is a lowercase key such as `twitter`, `line` or `youtube`, or `unknown`. `trigger` is `get_started` or `follow` | components/infrastructure/fan/web/global/browser-handoff "Handoff choices are recorded" |
| `checkout.step.viewed` | frontend | checkout | active | `event_id`, `ticket_stock_id`, `step`, `trace_id?` | Checkout drop-off by step | — |
| `concert.calendar.added` | frontend | concert | active | `event_id`, `artist_id?`, `surface`, `trace_id?` | Calendar adoption | — |
| `concert.detail.viewed` | frontend | concert | active | `event_id`, `artist_id`, `source`, `trace_id?` | Concert detail funnel. `source` is the screen that opened the concert sheet, or `concert_page` for the Concert page (`/concerts/:id`), which sends the event from the release of `close-product-analytics-gaps` | components/infrastructure/fan/web/route/concert "Opening the Concert page is recorded" |
| `concert.shared` | frontend | concert | active | `event_id`, `method`, `outcome`, `trace_id?` | Concert page sharing | — |
| `concert.source.clicked` | frontend | concert | active | `event_id`, `artist_id`, `trace_id?` | Outbound clicks to a concert's source | — |
| `display_name.changed` | frontend | display_name | active | `surface`, `is_set`, `trace_id?` | How many fans put a name on their images, and where they set it. `surface` is `tier` or `settings`. `is_set` is false when the name was removed. The name itself is never sent | components/infrastructure/fan/web/global/display-name-sheet "A change of the display name is reported without the name" |
| `email_verification.dismissed` | frontend | email_verification | active | `step`, `trace_id?` | Where fans close the sheet without verifying. `step` is `code` or `address` | components/infrastructure/fan/web/global/email-verification-sheet "Opening, closing and verifying are recorded" |
| `email_verification.opened` | frontend | email_verification | active | `trace_id?` | How often fans set out to verify or change their address | components/infrastructure/fan/web/global/email-verification-sheet "Opening, closing and verifying are recorded" |
| `email_verification.verified` | frontend | email_verification | active | `is_change`, `trace_id?` | Addresses verified. `is_change` says whether the verified address replaced the User's email | components/infrastructure/fan/web/global/email-verification-sheet "Opening, closing and verifying are recorded" |
| `entry.checkin.attempted` | frontend | entry | dormant | `event_id`, `trace_id?` | Entry funnel — activates when venue entry ships | — |
| `follow_limit.shown` | frontend | follow_limit | active | `tier`, `source`, `trace_id?` | How often fans reach the follow limit, and where. `tier` is `live_house`, `hall`, `arena`, or `guest` for a visitor without an account. `source` is `discovery`, `concert_page` or `other` | components/infrastructure/fan/web/global/analytics "Reaching the follow limit and choosing a plan are recorded" |
| `follow_plan.chosen` | frontend | follow_plan | active | `tier`, `previous_tier`, `trace_id?` | Plan interest: the tier chosen from the Plan screen or the follow limit sheet. `tier` and `previous_tier` are `live_house`, `hall` or `arena` | components/infrastructure/fan/web/global/analytics "Reaching the follow limit and choosing a plan are recorded" |
| `guest.follows.merged` | frontend | guest | active | `merged_count`, `trace_id?` | Guest follows carried into the new account | — |
| `guide.acted` | frontend | guide | active | `moment`, `is_guest`, `is_onboarding`, `trace_id?` | Guide moments: the share of shown moments whose target the fan used | — |
| `guide.dismissed` | frontend | guide | active | `moment`, `is_guest`, `is_onboarding`, `reason`, `trace_id?` | Guide moments: why a shown moment ended unused. `reason` is `other_tap` (a tap outside the target), `route_leave` (the fan left the screen) or `blocked` (a sheet, dialog, home-area prompt or celebration opened over it) | — |
| `guide.shown` | frontend | guide | active | `moment`, `is_guest`, `is_onboarding`, `trace_id?` | Guide moments: how many fans see each moment (`discovery.follow`, `discovery.swap`, `concerts.filter`, `sheet.notify`, `myArtists.tier`). A moment waiting behind a sheet, a dialog, the home-area prompt or a celebration sends nothing until it appears | — |
| `home_area.chosen` | frontend | home_area | active | `surface`, `is_onboarding`, `trace_id?` | Home area: how many of those asked answer. With `home_area.prompt.shown`, shows where they stop. `surface` is `timetable` or `settings` | — |
| `home_area.prompt.shown` | frontend | home_area | active | `surface`, `is_onboarding`, `trace_id?` | Home area: how many people are asked for one. `surface` is `timetable` | — |
| `notification.dismissed` | frontend | notification | active | `notification_id`, `type?`, `milestone?`, `path`, `trace_id?` | Notification fatigue | — |
| `notification.opened` | frontend | notification | active | `notification_id`, `type?`, `milestone?`, `path`, `source`, `trace_id?` | Notification CTR and the North Star. `source` is `push` (sent by the service worker) or `notification_center`; an event without it is a push from before the release of `close-product-analytics-gaps`. A click-through rate of pushes leaves out `notification_center` | components/infrastructure/fan/web/route/notifications "Opening a notification from the center is recorded", components/infrastructure/fan/web/global/service-worker "An opened push says that it is one" |
| `notification.permission.result` | frontend | notification | active | `answer`, `source`, `trace_id?` | Push opt-in by the place that asked. `source` `quest_ticket` is the push quest ticket; `post_signup_dialog` is no longer sent from the release of `offer-quests-on-the-timetable` | — |
| `my_artists.view.changed` | frontend | my_artists | active | `view`, `source`, `trace_id?` | How fans reach the Tier view. `view` is `list` or `tier`, `source` is `swap_tile` or `onboarding` | — |
| `onboarding.started` | frontend | onboarding | active | `trace_id?` | Acquisition funnel: `[Get Started]` tapped | — |
| `onboarding.timetable.ready` | frontend | onboarding | active | `followed_count`, `artists_with_concerts_count`, `trace_id?` | Onboarding completion | — |
| `perf.discovery_frames` | frontend | perf | active | `frames`, `interval_p50_ms`, `interval_p95_ms`, `longest_ms`, `over_50ms`, `bubbles`, `names_off_main_thread`, `entrance_frames?`, `entrance_p95_ms?`, `entrance_longest_ms?` | Smoothness of the artist bubbles. The `entrance_*` properties cover the entrance of the first bubble field, the first 2.2 s after its first bubble is drawn. They are absent when no field bled in on the visit, or when the visit ended or the field was paused before those 2.2 s were over | components/infrastructure/fan/web/route/discovery "Discovery frame timings are reported", "The entrance's frames are reported" |
| `perf.discovery_reveal` | frontend | perf | active | `entry`, `path`, `seed_count`, `ghosts_ms`, `first_name_ms`, `all_names_ms` | Time until Discovery shows artist names | — |
| `perf.long_animation_frame` | frontend | perf | active | `duration_ms`, `top_function`, `top_script`, `route` | Main-thread jank by route | — |
| `perf.rpc_call_telemetry` | frontend | perf | active | `window_ms`, `total`, `ok`, `deadline_exceeded`, `canceled`, `error`, `buckets`, `methods` | Client-observed RPC latency and deadline rate | — |
| `perf.slow_interaction` | frontend | perf | active | `interaction_type`, `duration_ms`, `route` | Slow interactions by route | — |
| `prompt_card.dismissed` | frontend | prompt_card | active | `kind`, `screen`, `trace_id?` | Prompt cards: how often each card is closed. `kind` is `sign_up` or `install`, `screen` is `my_artists`; `timetable` is no longer sent from the release of `offer-quests-on-the-timetable` | components/infrastructure/fan/web/global/prompt-card "Prompt cards are reported" |
| `prompt_card.shown` | frontend | prompt_card | active | `kind`, `screen`, `trace_id?` | Prompt cards: how often each card is seen, once per visit to the screen. `kind` and `screen` as for `prompt_card.dismissed` | components/infrastructure/fan/web/global/prompt-card "Prompt cards are reported" |
| `pwa.install.answered` | frontend | pwa | active | `answer`, `placement`, `trace_id?` | Install funnel: which place leads to an install. `placement` is `prompt_card`, `settings`, `action_menu`, `push_offer`, `quest_ticket` or `checkout` (`post_signup` is no longer sent from the release of `offer-quests-on-the-timetable`), and is absent from events sent before the release of `unify-fan-web-ui-with-m3` (December 2026) | components/infrastructure/fan/web/global/home-screen-install "Installing is reported" |
| `pwa.installed` | frontend | pwa | active | `via`, `trace_id?` | Install funnel | — |
| `quest.completed` | frontend | quest | active | `quest`, `ticket_opened`, `trace_id?` | Quest funnel: the Timetable finds a Quest done that it had found open for the same fan on this device. Sent once, at that visit and not at the action. `ticket_opened` says whether the fan opened the quest ticket in between. Before the release of `close-product-analytics-gaps` the event was sent when the ticket was stamped, without `ticket_opened`; `ticket_opened` true comes closest to that. `quest` is `follow`, `sign_up`, `install`, `push`, `journey`, `hype`, `share_tier_list` or `share_lineup` | components/infrastructure/fan/web/global/quest-ticket "A completed Quest is reported once" |
| `quest.ticket.declined` | frontend | quest | active | `quest`, `trace_id?` | Quest funnel: 「あとで」 pressed on a quest ticket. `quest` as for `quest.completed` | components/infrastructure/fan/web/global/quest-ticket "Quest tickets are reported" |
| `quest.ticket.opened` | frontend | quest | active | `quest`, `trace_id?` | Quest funnel: a quest ticket opened, each time. `quest` as for `quest.completed` | components/infrastructure/fan/web/global/quest-ticket "Quest tickets are reported" |
| `quest.ticket.shown` | frontend | quest | active | `quest`, `trace_id?` | Quest funnel: a quest ticket seen, once per session. `quest` as for `quest.completed` | components/infrastructure/fan/web/global/quest-ticket "Quest tickets are reported" |
| `share.preview.opened` | frontend | share | active | `kind`, `screen`, `item_count`, `trace_id?` | Word of mouth: how many fans get as far as seeing their image. `kind` is `timetable`. `screen` is `timetable` or `timetable_pick` (the picking screen shows its poster); an event without it is the Timetable's, from before the release of `close-product-analytics-gaps`. `item_count` 0 is a fan sent to mark a concert | components/infrastructure/fan/web/global/share-preview "Previews and shares are reported", components/infrastructure/fan/web/route/timetable "The picking screen's poster is reported as a preview" |
| `ticket.image.shared` | frontend | ticket | active | `event_id`, `outcome`, `trace_id?` | Word of mouth: a virtual ticket image shared. `outcome` is `completed`, `cancelled` or `downloaded` | components/infrastructure/fan/web/route/tickets "Sharing a ticket image is reported" |
| `ticket.lottery.entry.started` | frontend | ticket | active | `event_id`, `ticket_stock_id`, `ticket_count`, `trace_id?` | Lottery funnel: entry started (card authorised) | — |
| `ticket.lottery.entry.submitted` | frontend | ticket | active | `event_id`, `ticket_stock_id`, `ticket_count`, `trace_id?` | Lottery funnel: entry confirmed. Paired with `lottery_entry.won` / `lottery_entry.lost` | — |
| `ticket.purchase.initiated` | frontend | ticket | active | `event_id`, `ticket_stock_id`, `ticket_count`, `price_bucket`, `trace_id?` | Purchase funnel: tickets held. Paired with `order.paid` / `checkout.expired` | — |
| `tier.shared` | frontend | tier | active | `outcome`, `artist_count`, `excluded_count`, `has_display_name`, `trace_id?` | Word of mouth: the tier list image shared, and whether fans keep artists off it (「載せない」). `outcome` is `completed`, `cancelled`, `downloaded` or, from the release of `close-product-analytics-gaps`, `failed`. `has_display_name` says whether the image carried a display name; absent from events sent before the release of `separate-display-name-from-legal-name` | components/infrastructure/fan/web/route/my-artists "The tier list's share is reported once" |
| `timetable.first_shown` | frontend | timetable | active | `concert_count`, `is_guest`, `trace_id?` | Activation: the first Timetable with concerts on a device | components/infrastructure/fan/web/route/timetable "The first Timetable with concerts is recorded" |
| `timetable.shared` | frontend | timetable | active | `outcome`, `screen`, `concert_count`, `images`, `has_display_name`, `trace_id?` | Word of mouth: the live lineup images shared. `outcome` is `completed`, `cancelled`, `downloaded` or `failed`. `screen` is where the fan shared, `timetable` or `timetable_pick`. `failed` and `screen` are sent from the release of `close-product-analytics-gaps`. `images` is `poster`, `timetable` or `both`. `has_display_name` says whether the image carried a display name; absent from events sent before the release of `separate-display-name-from-legal-name` | components/infrastructure/fan/web/route/timetable "What a timetable share carries and reports" |
| `web.vitals` | frontend | web | active | `name`, `value`, `rating`, `navigation_type`, `route` | Core Web Vitals by route | — |
| `welcome.demo.viewed` | frontend | welcome | active | `trace_id?` | Share of visitors who reach Screen 2. Sent once per visit to the page, when Screen 2 first comes into view, whether or not its story plays. Compare with `welcome.hero.viewed`. Screen 2 is not shown without preview data. Sent from the release of `tell-welcome-story-in-motion` | components/infrastructure/fan/web/route/welcome "The story is reported" |
| `welcome.hero.viewed` | frontend | welcome | active | `film`, `trace_id?` | Share of `/welcome` page views that get past the opening to Screen 1. Sent once per visit to the page. `film` is the film of the visit: `horizon`, `scratch`, `beam`, `signal`, `cross` or `warp` | components/infrastructure/fan/web/route/welcome "The opening reports which film was seen, heard and left" |
| `welcome.opening.continued` | frontend | welcome | active | `to`, `trace_id?` | A guest who was here before goes on from the opening without the onboarding. `to` is `timetable` (「タイムテーブルを開く」) or `sign_in` (`[Log In]`). A first visitor sees neither action. Sent from the release of `tell-welcome-story-in-motion` | components/infrastructure/fan/web/route/welcome "The story is reported" |
| `welcome.opening.viewed` | frontend | welcome | active | `film`, `$feature/welcome-opening-film`, `trace_id?` | Exposure event of the Experiment `welcome-opening-film`: the waiting picture of the film assigned to the device was drawn, before any tap. Sent once per visit to the page, and not for a film the address names, not under reduced motion and not while the text stands in for the film. Both properties hold the film, `beam` or `signal`. Break results down by `film`: on every other event, `$feature/welcome-opening-film` is a value PostHog's SDK adds, not the film the visitor saw | components/infrastructure/fan/web/route/welcome "The opening reports which film was seen, heard and left" |
| `welcome.sound.played` | frontend | welcome | active | `film`, `trace_id?` | Share of visitors who tap the waiting picture and hear the opening film's sound: only a tap starts the sound, together with the film. Sent once per visit to the page, also for a film the address names (`?film=beam`), which `welcome.opening.viewed` leaves out: count only visitors who sent both. `film` is `beam` or `signal` | components/infrastructure/fan/web/route/welcome "The opening reports which film was seen, heard and left" |
| `welcome.story.finished` | frontend | welcome | active | `screen`, `taps`, `trace_id?` | Share of visitors who see a screen's story to its end, where its actions come. Sent at most once per screen and visit, and only when the story played to its actions, with or without taps: not when the visitor scrolled past it, moved the focus to an action or asks for reduced motion, which show the end at once. `screen` is `hero` (Screen 1) or `demo` (Screen 2). `taps` is how many taps wound the story forward; 0 means it was watched. Sent from the release of `tell-welcome-story-in-motion` | components/infrastructure/fan/web/route/welcome "The story is reported" |
| `$ai_generation` | backend | ai | active | PostHog LLM analytics properties (`$ai_*`) | LLM cost and latency per request. The name is PostHog's, so it does not follow the naming convention | — |
| `artist.represented` | backend | artist | active | `organizer_id`, `artist_id`, `trace_id?` | Organizer↔artist roster growth. Keyed on `organizer_id` | — |
| `checkout.expired` | backend | checkout | active | `checkout_id`, `ticket_stock_id`, `ticket_count` | Purchase funnel: a hold that lapsed | — |
| `concert.ingest.completed` | backend | concert | active | `artist_id`, `outcome`, `published_count`, `staged_count`, `filled_count`, `conflict_count` | Concert ingest pipeline health (no fan) | — |
| `concert.search.completed` | backend | concert | active | `artist_id`, `trigger`, `outcome`, `series_count`, `event_count`, `error_code?` | Concert search pipeline health (no fan) | — |
| `follow.created` | backend | follow | active | `artist_id`, `trace_id?` | Follow funnel, retention cohort | — |
| `follow.hype_changed` | backend | follow | active | `artist_id`, `hype`, `set_by` | Hype adoption: how many fans choose a level, and how often the app's raise is kept. `set_by` is who set the level: `fan` (SetHype, including a fan who picks the level the follow already had) or `inference` (the app raised it after the fan's journey for a distant concert). `default`, the level a new follow starts at, is a value of the same field but is never announced as a change | — |
| `follow.removed` | backend | follow | active | `artist_id`, `trace_id?` | Engagement loss | — |
| `follow_plan.changed` | backend | follow_plan | active | `tier`, `status`, `next_tier?`, `trace_id?` | Paid plan conversion, downgrade and churn. The plan as it is after the change. `tier` and `next_tier` are `live_house`, `hall` or `arena`; `status` is `active` or `payment_failed`. The first event of a person at `hall` or `arena` is a fan who started to pay, `next_tier` `live_house` one who stopped the renewal, and `tier` `live_house` one whose plan ended. A renewal sends nothing, and no amount is sent | components/infrastructure/backend/process/product-analytics "A change of a fan's plan is recorded" |
| `lottery_entry.lost` | backend | lottery_entry | active | `lottery_entry_id`, `ticket_sale_id`, `ticket_stock_id`, `result`, `capture_failed` | As `lottery_entry.won`; `lost` also covers a reverted win and an entry ended by a cancelled concert (`capture_failed` marks a win lost to a failed charge) | — |
| `lottery_entry.won` | backend | lottery_entry | active | `lottery_entry_id`, `ticket_sale_id`, `ticket_stock_id`, `result`, `capture_failed` | Lottery outcomes per fan. Recorded once per LOTTERY_ENTRY.won or LOTTERY_ENTRY.lost announcement. These two replace `ticket.lottery.result` | — |
| `order.paid` | backend | order | active | `order_id`, `event_id`, `ticket_count`, `amount`, `currency`, `source`, `lottery_entry_id?`, `checkout_id?`, `resale_entry_id?` | Paid orders by how they were bought. `source` is `lottery_entry`, `checkout` or `resale_entry` (an Order won through official resale), and exactly the matching id is sent. Recorded once per ORDER.paid announcement, at the Order's pay time | — |
| `organizer.activated` | backend | organizer | active | `organizer_id`, `trace_id?` | Organizer onboarding — a vetted Organizer's Organization was provisioned and the Organizer became active. Group/admin-actor event keyed on `organizer_id` (no fan `distinct_id`) | — |
| `push_subscription.subscribed` | backend | push_subscription | active | `device_type`, `trace_id?` | Notification opt-in funnel, paired with the frontend `notification.permission.result` | — |
| `push_subscription.unsubscribed` | backend | push_subscription | active | `device_type`, `trace_id?` | Push churn vs. browser cache-clear | — |
| `ticket.admitted` | backend | ticket | active | `ticket_id`, `event_id` | Entry: tickets admitted at the door | — |
| `ticket_journey.status_changed` | backend | ticket_journey | active | `event_id`, `to_status`, `set_by`, `trace_id?` | Interest-tier progression (PENDING→TRACKING→ATTENDING), engagement depth. The status before the change is the `to_status` of the fan's previous `ticket_journey.status_changed` for the same `event_id`, derived in PostHog; the backend does not send `from_status`. `set_by` is who set the status: `fan`, `platform` (Applied for a lottery entry, Paid for a paid Order on Liverty Music) or `inference` (Tracking after the fan added the concert to their calendar); a change of `set_by` alone (the fan confirming an inferred status) is announced too | — |
| `ticket_sale.search.completed` | backend | ticket_sale | active | `artist_id`, `trigger`, `outcome`, `series_count`, `returned_count`, `new_count`, `error_code?` | Published-sale search pipeline health (no fan). `trigger` is what started the search: `daily` (the 21:00 job) or `tracking` (a fan set Tracking on a concert of the Series), to measure how many searches tracking adds and what they find | — |
| `user.created` | backend | user | active | `signup_month`, `trace_id?` | Acquisition by month, signup funnel, D7/D30 retention cohort. Sets the person property `$internal_or_test_user` for a User at an internal email domain | components/infrastructure/backend/process/product-analytics "A new account of our own is marked as an internal person" |
| `user.signed_in` | backend | user | active | `trace_id?` | Active user trends, returning/active-user retention cohorts | — |

### Removed events

The following events were removed from the collected set. Each is recorded here with the reason so a future reviewer can see why the name is intentionally absent (and MUST NOT be silently re-added).

| Event name | Source | Removal reason |
| --- | --- | --- |
| `organizer.concert.published` | BE | **Phantom** — the constant never had an emission call site. |
| `notification.requested` | FE | **Replaced** — the onboarding rework (frontend `3fd07c0e`) reports the browser's answer as `notification.permission.result`, which carries the same `source`. |
| `page.viewed` | FE | **Firehose** — fired on every navigation; highest volume, lowest insight. The signup form it might have measured lives on the Zitadel hosted-login domain, out of the frontend's reach. |
| `account.signup.started` | FE | **Phantom** — no emission call site ever existed. |
| `account.preferred_language.updated` | BE | **Wrong altitude** — models durable user *state* as an *action* event. Replaced by a `preferred_language` person property (added in the follow-up person-property change, not here). |
| `user.deleted` | BE | **Phantom** — no emission call site ever existed. |
| `artist.discovery.viewed` | FE | **Redundant** — fired 1:1 with `artist.follow.requested` (same `artist_id`, `source`, instant) and measured no impressions. |
| `artist.follow.requested` | FE | **Redundant** — duplicated the backend `follow.created` for a single-tap action; the `source` attribution it carried is a one-off analysis, not a standing metric. |
| `sales_reminder.delivered` | BE | **Double-count** — a sales-reminder push was already counted with the other notification deliveries (now the `notification_delivery` analytics log lines, by `notification_type`). Delivery-failure visibility (`no_subscription` / `failed`) moves to an operational log-based metric, not product analytics. |
| `notification.delivered` | BE | **Wrong altitude** — a delivery outcome is an operational fact, not a fan action. Delivery rates come from the backend's `notification_delivery` analytics log lines, which the BigQuery view `mart_pipeline_health_daily` reads; the Notification no longer stores its outcome and `NOTIFICATION.delivered` is no longer announced (`add-notification-center`). |
| `ticket.lottery.entry.accepted` | BE | **Phantom** — never-wired name constant; ticket sales are deferred indefinitely. |
| `ticket.lottery.entry.rejected` | BE | **Phantom** — never-wired name constant; ticket sales are deferred indefinitely. |
| `ticket.lottery.result.assigned` | BE | **Phantom** — never-wired name constant; ticket sales are deferred indefinitely. |
| `ticket.purchase.completed` | BE | **Phantom** — never-wired name constant; ticket sales are deferred indefinitely. |
| `ticket.purchase.failed` | BE | **Phantom** — never-wired name constant; ticket sales are deferred indefinitely. |
| `ticket.email.parsed` | BE | **Capability removed** — the ticket-email import capability was removed; the OS/Gmail share action that fed its ingestion path no longer exists and the emitter no longer exists. |
| `ticket.mint.completed` | BE | **Capability removed** — the blockchain ticket (SBT mint) system was removed under the Scenario A walled-garden pivot; the emitter no longer exists. |
| `entry.zk_proof.verified` | BE | **Capability removed** — the blockchain ZKP entry system was removed under the Scenario A walled-garden pivot; the emitter no longer exists. |
| `entry.zk_proof.rejected` | BE | **Capability removed** — the blockchain ZKP entry system was removed under the Scenario A walled-garden pivot; the emitter no longer exists. |
| `pwa.install.banner_shown` | FE | **Surface removed**: the install banner gave way to the prompt card (`unify-fan-web-ui-with-m3`), and `prompt_card.shown` with `kind` `install` measures what it did. Last emitted by frontend releases before v1.200.0, which reached production on 2026-12-17 (UTC). |
| `welcome.film.selected` | FE | **Feature removed** — Welcome no longer lets visitors choose the opening film (frontend v1.220.0). The app assigns one, reported by `welcome.opening.viewed`. |

### Sign-in source notes

- `user.signed_in` is sourced from a Zitadel Actions v2 **event execution** on `session.user.checked`: the backend `/account-login-event` webhook records the sign-in (User.RecordLogin), which announces `USER.signed_in`, and the receiver `track-user-signed-in` records it under the same name in lower case. `session.user.checked` is stored once per interactive login through the hosted Login UI; a silent `refresh_token` grant touches only the `oidc_session` aggregate and a machine `jwt_profile` grant never creates a Login-UI session, so the event is emitted **exactly once per interactive login and never on token refresh or machine grant** — the sign-in metric is never inflated. An event execution is fire-and-forget and cannot alter the auth request/response (unlike the reverted `response`-on-`CreateSession` approach, which broke sign-in). The event was named `account.login`, then `account.signin`, and took its subject's name in `align-event-names-with-entities`.
- **Signup is represented by `user.created`, not a separate `account.signup.completed` event.** Signup occurs at the same instant `user.created` is emitted, so a distinct completion event would double-count signups; `account.signup.completed` is therefore an alias of `user.created` and is not emitted. (The former FE pre-consent `account.signup.started` intent event was removed — it never fired; see the Removed events section.)

### The screen of a server event

The events of the backend (`follow.created`, `follow.removed`, `follow.hype_changed`, `ticket_journey.status_changed`) say what was stored and not on which screen the fan acted, because the backend does not know the screen. The fan app sends `$pageview` on every arrival on a screen (requirement "Every screen change and every leave is recorded" of `components/infrastructure/fan/web/global/analytics`), so the last `$pageview` of the same person before the event names it. The query below counts the events of the last 30 days by screen:

```sql
WITH server AS (
  SELECT uuid, event, person_id, timestamp, properties.artist_id AS artist_id
  FROM events
  WHERE event IN ('follow.created', 'follow.removed', 'follow.hype_changed', 'ticket_journey.status_changed')
    AND timestamp > now() - INTERVAL 30 DAY
), guest AS (
  SELECT DISTINCT person_id, properties.artist_id AS artist_id
  FROM events
  WHERE event = 'artist.follow.guest' AND timestamp > now() - INTERVAL 60 DAY
), views AS (
  SELECT person_id, timestamp, properties.$pathname AS path
  FROM events
  WHERE event = '$pageview' AND timestamp > now() - INTERVAL 31 DAY
), resolved AS (
  SELECT server.uuid AS id, any(server.event) AS event, any(server.person_id) AS person_id,
    any(server.artist_id) AS artist_id,
    argMaxIf(views.path, views.timestamp, views.timestamp <= server.timestamp) AS screen
  FROM server LEFT JOIN views ON views.person_id = server.person_id
  GROUP BY server.uuid
)
SELECT resolved.event AS event,
  multiIf(
    resolved.event = 'follow.created' AND guest.artist_id IS NOT NULL AND guest.artist_id != '', 'merged guest follow',
    coalesce(nullIf(resolved.screen, ''), 'no page view')
  ) AS made_on,
  count() AS n
FROM resolved
LEFT JOIN guest ON guest.person_id = resolved.person_id AND guest.artist_id = resolved.artist_id
GROUP BY event, made_on
ORDER BY event, n DESC
```

- **Merged guest follows** are the follows a fan made as a guest, which the backend stores at the sign-in. Their screen is the `source` of the `artist.follow.guest` event with the same artist.
- **Discovery** has one address, `/discovery`, for the artist bubbles and for its Concerts view, so the query cannot tell them apart.
- **No page view** is a person whose app sent none, such as a fan who turned the analytics off.

## Funnels and dashboards

Initial PostHog dashboards built on top of this catalogue:

1. **Live-music engagement funnel (primary)** — `follow.created` → `notification.opened` → `concert.detail.viewed`. This is the one loop the current product can actually observe: register artists → open notifications → engagement. How many notifications reached a browser is read from the BigQuery view `mart_pipeline_health_daily`, not from PostHog. The funnel terminates at `concert.detail.viewed`, the last observable step; the former downstream steps (`ticket.lottery.entry.accepted`, `ticket.purchase.completed`, `entry.zk_proof.verified`) were removed or are dormant until ticket sales and venue entry ship.
2. **D7 / D30 retention by signup month** — cohorted on `user.created.signup_month`. Language segmentation uses the `preferred_language` **person property** (added in the follow-up person-property change), not an event.
3. **Per-domain event volume** — count of events by domain prefix, watched against the PostHog free-tier 1M events/month ceiling.
4. **Welcome funnel** — `welcome.hero.viewed` → `welcome.story.finished` (`screen` = `hero`) → `welcome.demo.viewed` → `welcome.story.finished` (`screen` = `demo`) → `onboarding.started`. It shows at which screen first visitors stop. Visitors who scroll past a story or ask for reduced motion send no `welcome.story.finished`, so read the steps as shares of `welcome.hero.viewed`, not as a strict sequence.

## Adding a new event

1. Decide the repository (frontend for UI and intent, backend for trust-critical state changes, both only for the paired-events set).
2. Add a row to the [Event catalogue](#event-catalogue) table with the name, repository, domain, properties, consumers and spec requirement, and merge it.
3. Add the corresponding constant to [`frontend/src/services/analytics-events.ts`](https://github.com/liverty-music/frontend/blob/main/src/services/analytics-events.ts) or [`backend/internal/usecase/analytics_events.go`](https://github.com/liverty-music/backend/blob/main/internal/usecase/analytics_events.go).
4. If the event is emitted from the backend and follows a stored change, add a handler to `event.AnalyticsConsumer` and a `track-*` row for it in the table of receivers (`backend/internal/di/receivers.go`), on the queue `analytics`; see [event-delivery-design.md](../event-delivery-design.md).

To remove an event, remove its constant first, then move its row to [Removed events](#removed-events) with the reason.
