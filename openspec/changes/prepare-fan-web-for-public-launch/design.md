## Context

See proposal.md - Why. The facts below were read on 2026-12-09 at frontend `18b0057b`, backend `ea7e0cd5`, cloud-provisioning `154bea72`.

- **Analytics.** posthog-js is loaded lazily (`src/lib/analytics/analytics-service.ts`) through the reverse proxy `beat.liverty-music.app`, with `persistence: 'localStorage+cookie'` while Analytics is on and `memory` while off. Campaign values come from the SDK's built-in campaign capture; `before_send` strips the query of same-origin addresses. No code handles `gclid`, `gbraid`, `wbraid` or `twclid`. `identify()` is called from the sign-in callback and from user hydration; an identify requested before the SDK loads is buffered. Production had 31 sign-ups and 18 identified persons in the 60 days to 2026-12-09, and no person with an initial campaign property.
- **Sign-up completion.** The one branch that runs exactly once per new account is `created && isSignUpFlow` in `sign-in-callback-route.ts` (around line 167), before the redirect to the return path or `/timetable`.
- **Content Security Policy.** Declared in `frontend/Caddyfile` for HTML responses (page-delivery spec); it allows PostHog, Stripe and Zitadel only.
- **Sharing.** The Concert page shares `canonicalEventUrl(origin, id)` with no query (`concert-page.ts`); the virtual ticket shares a PNG made by `ShareImage` and sends no event. Nothing shares the app or a timetable.
- **Search.** No `robots.txt` or `sitemap.xml`: Caddy rewrites unknown paths to `index.html`, so both answer 200 with the app's HTML. `/concerts/*` HTML gets Open Graph tags from the backend's `GET /link-preview/concerts/{id}` through a Caddy `templates` include. The comment at `index.html:17` still says `/events/*`.
- **Contact.** The owner's personal address is hard-coded in `error-boundary-service.ts` (`REPORT_EMAIL_ADDRESS`, also used by Settings), `seller-disclosure.ts`, three locale strings per language, and the error-banner spec. The backend sends from `noreply@mail.liverty-music.app` with no Reply-To; the Web Push VAPID subject defaults to a personal address (`pkg/config/config.go`), and the MusicBrainz and ListenBrainz User-Agents carry another (`listenbrainz/client.go`, `musicbrainzdump/source.go`). `liverty-music.app` has no MX record and no inbound mail.
- **Event catalogue.** `specification/docs/analytics/event-catalog.md:8` says CI fails a code-side event constant missing from the catalogue; no workflow in any repository does this. `openspec/config.yaml` has `rules` for `specs` and `tasks` only.

## Goals / Non-Goals

**Goals:**
- Every requirement in this change's specs is live in production before the ads start.
- The ad platforms receive the sign-up conversion through their own tags, without personal data.
- New screens cannot ship unmeasured without someone deciding so in writing.

**Non-Goals:**
- Server-to-server conversion upload (Google Data Manager API, X Conversion API). The browser tags come first; a server upload is added only if the tags' match rate proves too low after launch.
- Server-side rendering of page bodies. Search engines that run scripts see the app; others get the head tags and the sitemap.
- An FAQ page, an in-app review prompt or NPS, first-load speed (frontend#1224), how paid plans are offered at launch, and production capacity and monitoring (`prepare-production-for-public-launch`).

## Decisions

### 1. In an in-app browser the app shows only an entrance screen

**Why forced (owner, 2026-12-11).** The first version offered a dismissible dialog at `[Get Started]` and the first follow. A visitor who landed on any other page, or chose to continue, stayed in a browser where follows are lost, passkeys do not work and the app cannot be installed. The owner decided that every page leads to the usual browser, and that the screen doing so must feel like part of the service (a live ticket, almost no text), because it is the first thing a visitor from an ad sees. The accepted risk: some visitors leave who would have continued, and an ad review may judge the screen as blocking content (not verified). `browser_handoff.shown` against sign-ups in PostHog shows the cost.

**Detection.** No browser API says "this is an in-app browser"; the user agent is the only signal. `inapp-spy` (MIT, maintained) is used instead of a hand-written pattern list. A false positive now locks a visitor out, so only a phone or tablet whose user agent names an app counts: an unnamed web view (`appKey` absent) is let through. `inapp-spy` 5.0.10 has no YouTube key, so the app matches `youtube` itself, and it reports an installed iOS web app as in-app, so standalone display mode is excluded. iPadOS names a Mac in the user agent, so a Mac user agent with a touch screen (`navigator.maxTouchPoints > 1`) counts as a tablet (not verified on a device).

**Where it is decided.** A router `canLoad` hook asks `IBrowserHandoffService` for the target route. When the entrance screen is due, the hook returns `false`, so the page is never loaded (nothing flashes, no page event is sent, no sheet or guide opens over the screen) and the address bar keeps the arrival address, which the in-app browser's own "Open in browser" then opens, query string included. The app shell shows the screen and none of its chrome. The screen is a `popover="manual"` element, which neither Escape nor back dismisses, so back still leaves to the app the visitor came from. Exempt routes: the two sign-in callbacks, `verify-email`, `verify/callback` and `legal/*`; blocking them would break a sign-in or verification that is under way. A visitor who moves on from one of them is blocked with the app loaded afresh at its top address, because the address bar still holds the exempt screen's address (a sign-in callback's works only once).

**Real-device results (owner's Pixel, 2026-12-11).** YouTube Android (user agent `... Android 10; K; wv) ... Chrome/158.0.0.0 Mobile Safari/537.36 YouTube`): an `intent:` navigation opens Chrome, both on a tap and automatically on load. X Android 12.50.0 (user agent contains `TwitterAndroid/12.50.0`): every method failed (an error banner "No apps can perform this action.", or the page reloaded inside X). So the app keeps a list of apps verified to hand over (`youtube`, Android only) and shows the manual steps to everyone else. Adding an app to the list needs a real-device check.

**Where the menu is.** On the same phone, X 12.50.0 draws its menu button in a bar at the bottom, over the page, and the post it came from covers the page below that bar (the owner's screenshots, 2026-12-11); the menu items are "Open in browser" and "Copy link". So for X on Android the pointer goes down and the copy control sits above the ticket. Every other app keeps the pointer to the top right, where YouTube has its menu; other apps and iOS are not verified.

**Android handoff.** `intent://<host><path+query>#Intent;scheme=https;action=android.intent.action.VIEW;end`, with no `package`, so the default browser opens. No `S.browser_fallback_url`: it would reload the page inside the app and ask again, in a loop.

**By hand.** The pointer assumes the menu is at the top right, as in X on Android. The menu's own label and position in other apps and on iOS are not verified.

Alternatives: a dismissible dialog (replaced, see above); carrying follows in the URL to the new browser (no help to passkeys or installing); a server-side redirect (no way to open another browser from a response).

### 2. Ad tags load with Analytics consent, from configuration

The Google tag (`gtag.js`, Google Ads conversion id `AW-…` and the sign-up conversion label) and the X Pixel (`uwt.js`, pixel id and the sign-up event id) load in the same gate as PostHog (`AnalyticsService` init: idle slot, and on Discovery after the first artist name), only while Analytics is on, so one Settings switch governs all measurement. A separate "ads" switch was rejected: it adds a concept the fan must understand, and the legal requirement (電気通信事業法 外部送信規律) is disclosure, which the Privacy Policy carries (legal-document delta).

The ids are fan-web ConfigMap values (`googleAdsTagId`, `googleAdsSignUpConversionLabel`, `xPixelId`, `xSignUpEventId`), required in the prod overlay: the config check that rejects a missing required key fails the start-up for them too, so a deploy without ids is loud rather than silently unmeasured.

**Conversion.** The sign-in callback's `created && isSignUpFlow` branch stores a pending conversion keyed by the account id (`src/adapter/storage/`); the ad measurement service reports it through each tag as that tag finishes loading (`gtag('event', 'conversion', { send_to: 'AW-…/label' })`, `twq('event', '<event id>', {})`), records per tag `adConversion.reported:<tag>:<userId>`, so a reload or a later sign-in never reports twice, and drops the pending entry after the visit ends: a tag blocked by an ad blocker never holds back the other. No email, phone or id is passed (no enhanced conversions). The X Pixel by default reads email, phone and name from forms, sends events of its own and reads `dataLayer`, so the app turns all three off; Google Ads' enhanced conversions, including automatic collection, stay off in the account settings. Neither tag is loaded on the callback and verification routes, whose addresses carry one-time codes. A loaded script cannot be unloaded: when Analytics is turned off mid-visit, Google gets denied consent and `ga-disable`, and the app stops calling the X Pixel, which has no consent call.

**CSP.** The `script-src`, `connect-src`, `img-src` and `frame-src` additions come from Google's "Use a Content Security Policy" guide for the Google tag and X's pixel documentation, read at implementation time, and are checked in production's browser console (no CSP violation after a test conversion).

### 3. Click ids ride on the existing campaign path

posthog-js captures a set of campaign and click parameters itself. The implementation first checks, against the installed posthog-js version's source, which of `gclid`, `gbraid`, `wbraid` and `twclid` it already captures and persists as `$initial_*`; the missing ones are registered as properties and `$set_once` initial values by `AnalyticsService` on the first event of a visit that carries them. The missing initial campaign in production is diagnosed first: candidates are the hosted-login round trip (`auth.liverty-music.app` as referrer on return), the buffered identify, and the memory persistence of a visitor who had Analytics off; the fix follows the cause, with a test that fails without it.

### 4. Identify before any event as the fan

The 31/18 gap is diagnosed from production data: which sign-ups have no `$identify`, by source and device. The fix makes the callback complete the SDK's identify before the queued events of the fan are sent, instead of buffering it behind them. The weekly drift job (decision 8) keeps reporting `user.created` without an identified person.

**Diagnosis (task 5.1, production PostHog, 70 days to 2026-12-10; posthog-js 1.457.11).**

- Of the 33 `user.created` events, 30 belong to accounts with no event from the web app at all (server events only, created in pairs seconds apart or by Stripe and E2E runs). Nothing in the app can identify them; they are not a measurement gap in the fan app.
- Of the accounts that used the web app, one was never identified (2026-12-09, iPhone Safari). Its device still held an earlier account's identity while browsing before the sign-up: `identify()` only sends `$identify`, and only marks the person identified, when the SDK's current identity is anonymous; from an identified one it switches the distinct id silently (`posthog-core.js` `identify`, `identityDidChange && isKnownAnonymous`). So a sign-up on a device that was never reset ties nothing. The fix: before identifying, if the SDK is identified as a different distinct id, `reset()` first; and a guest boot with an identified SDK is reset, so the guest's events are anonymous and merge into the account that signs up.
- No person has an initial campaign property because no visitor who arrived with campaign values has signed up: the only such visits (`utm_source=test`, 2026-10-24/25, 10 visitors) stayed anonymous, and anonymous visitors have no person profile. The SDK stores the first campaign values at the first capture and applies them at `$identify`, so this follows from the fix above; task 5.2 verifies the round trip with the real SDK.
- Task 5.3: the SDK's built-in campaign parameters already include `gclid`, `gbraid`, `wbraid` and `twclid` (`PERSONAL_DATA_CAMPAIGN_PARAMS`), so no registration is added unless the real-SDK test shows one missing.
- Found while implementing 5.2: posthog-js reads the campaign values and the person's first address from the address bar at its first capture, and the app loads it late, so both were lost when the fan navigated or left for hosted login first. The app keeps the landing address and referrer (in `sessionStorage` until the SDK loads) and gives them to the SDK before anything is captured, again after a `reset()` between two accounts. The person's first values go through the SDK-internal `$initial_person_info` property, which has no public option; `page-view.spec.ts` runs the real SDK and fails if an upgrade changes it.

### 5. Event names

New frontend events follow the catalogue's `<object>.<action>` style: `auth.failed` (flow, failure kind, source), `timetable.first_shown` (concert count, guest), `follow_limit.shown` (tier, source), `follow_plan.chosen` (tier, previous tier), `account.deleted`, `browser_handoff.shown` (app, trigger), `browser_handoff.chosen` (choice), `app.shared` (outcome), `timetable.shared` (outcome, concert count), `ticket.image.shared` (event, outcome). `concert.shared` stays, and `artist.follow.guest` gains a `source` property.

Two moments stay with the events the catalogue already chose: a completed sign-up is `user.created` and a completed sign-in `user.signed_in` (catalogue "Sign-in source notes": a frontend completion event would double-count), and a signed-in fan's follow is `follow.created`, whose screen of origin the catalogue dropped as a one-off analysis (Removed events, `artist.follow.requested`). Only the guest follow gets its source: guests are the visitors an ad or a share brings, and their source cannot be read from anything else. The sign-up's source is already joinable through `auth.started` (`source`) and the identified person. The Plan screen and the follow limit sheet belong to `cap-follows-with-fan-plans`; this change only adds the two events to them.

### 6. Share addresses

One helper builds every shared address from a path and a campaign (`app`, `timetable`, `concert`), adding `utm_source=share&utm_medium=fan&utm_campaign=<campaign>`. The Concert page keeps `canonicalEventUrl` for the calendar entry and the canonical tag. The Timetable image reuses the virtual ticket's `ShareImage` approach (canvas to PNG, `navigator.share({ files })`, download fallback); its values are the concerts Timetable already shows, read from the responses Timetable renders (`ConcertService.ListFollowed` for a signed-in fan, the guest timetable's `ConcertService.ListByArtists`): the Concert's local date, the performing Artists' names and the Venue's name. No new read is needed.

### 7. Search engines

- `robots.txt` is a static file in `frontend/public/` (Caddy serves existing files before its SPA rewrite). It disallows nothing: a crawler that may not fetch a page never reads its `noindex`, and can still index the bare address from an outside link (Google Search Central, "Block Search indexing with noindex").
- `X-Robots-Tag: noindex` is set by Caddy on HTML responses for the account and guest-data path prefixes, rather than a meta tag the app would set after scripts run.
- The canonical link of every HTML page is written by Caddy's `templates` from the request path, so it is right without scripts. `templates` therefore runs for every HTML response, not only `/concerts/*`; the site-wide `<title>` and description in `index.html` become the fallback branch of the same template, so a Concert page carries exactly one title and description.
- The backend's link preview template (`linkpreview/tags.html.tmpl`) adds no canonical link (Caddy is its one writer) and adds `<title>`, the meta description and a JSON-LD `MusicEvent` (`eventStatus` `EventCancelled` for 中止), from the values it already reads through `ConcertUseCase.Get`.
- `GET /sitemap.xml` is a backend HTTP endpoint beside the link preview handler, built from `ConcertUseCase.ListPublished` (filtering `Concert.List`, which already returns the whole catalog with publish state and Series) and cached for 15 minutes; Caddy reverse-proxies it like `/__link-preview/*`. When the read fails the handler still returns the static pages. With the pilot's handful of Series, reading the whole catalog is cheap; a filtered query is a later optimisation behind the same behavior.
- The stale `/events/*` comment in `index.html` is fixed.

### 8. Measurement stays complete

- **At planning time.** `openspec/config.yaml` gains `rules.proposal` and `rules.design`: a proposal that adds or changes a screen or a fan action lists the analytics event that measures it, or says why none; design.md names the event and its properties. Most gaps start here (a screen built with no thought of measuring it), and the rule reaches every planning session through `openspec instructions`.
- **In CI.** frontend and backend each get a check, run in their CI, that reads `docs/analytics/event-catalog.md` from specification's `main` (public raw URL) and fails when a code-side event constant is missing from the catalogue's active events table. It checks only this direction: the catalogue entry merges before the code that emits it, so a check of the other direction would fail every PR between the two merges. A catalogued event that no code emits shows up in the weekly job as never received. A removed event moves to the catalogue's Removed events table, as today, which the weekly job ignores. Specification merges the catalogue entry first, so the code PR's check passes; the catalogue's claim at line 8 becomes true.
- **Against production.** A weekly GitHub Actions workflow in specification queries PostHog (HogQL over the last 7 days, through a read-only personal API key with the query scope, stored as a repository secret by cloud-provisioning's Pulumi from ESC) and updates one open issue labelled `analytics-drift` listing events received but not catalogued, active catalogued events never received in 30 days, and the number of `user.created` without an identified person in the period. Fans with Analytics off are never identified by design and count in that number, so the issue states it for a person to judge against the share of fans who turned Analytics off, rather than as a failure. A rare event (such as `pwa.installed`) can appear as never received; the issue is for a person to judge, not a failure.
- CLAUDE.md text and hooks were rejected as the main mechanism: people and agents skip them.

### 9. Support address

`support@liverty-music.app` receives mail through Cloudflare Email Routing, declared in cloud-provisioning's Pulumi (Email Routing settings, the routing rule, the destination address, and the MX, SPF and DMARC records Email Routing requires), forwarding to the owner's address, which the Pulumi program reads from ESC rather than from code. The zone is shared by every environment, so only the prod stack declares these (a dev preview shows nothing; the prod preview is the check). Enabling Email Routing (`EmailRoutingDns`) makes Cloudflare add and lock the MX, SPF and DKIM records, whose MX hosts it assigns per zone, so the program declares only the DMARC record itself. The Cloudflare API token needs Email Routing permissions it does not have yet (the API answered 403 on 2026-12-10), which the owner adds in the dashboard once. Confirming the destination address is a click in an email Cloudflare sends: a one-time action, done by the owner (config.yaml `tasks` rule). Sending stays on Postmark from `mail.liverty-music.app`; the backend adds `Reply-To: support@liverty-music.app` (a required setting, `POSTMARK_REPLY_TO_ADDRESS`, set in the backend prod overlay by cloud-provisioning before the backend change merges), sets the VAPID subject to `mailto:support@liverty-music.app` (dropping the personal default), and uses the support address in the MusicBrainz and ListenBrainz User-Agents, which those services require to carry a contact. The frontend's single constant replaces `REPORT_EMAIL_ADDRESS` and the seller disclosure's address, and the locale strings name it. The Zitadel admin user and the Google OAuth consent screen's support email are accounts, not fan-facing contacts, and stay as they are (the consent screen requires a Google account or group).

### 10. Help copy

The three help sheets are rewritten in the friend voice (frontend AGENTS.md "Brand expression and copy voice") against what the screens do today, and get a 困ったときは section with a `mailto:` row. Help is not added to more screens in this change: the action menu, which hosts the help item, exists only on those three.

## Risks / Trade-offs

- [An in-app browser has no "Open in browser" where the pointer says] → the copy control works everywhere; the real-device check on the preview covers X and YouTube on Android.
- [The entrance screen raises the bounce rate of ad visitors] → compare `browser_handoff.shown` with sign-ups in PostHog after launch.
- [Ad blockers or browser tracking protection block the tags] → conversions are undercounted, never wrong; PostHog's `user.created` with the person's first campaign stays the internal source of truth for comparing channels.
- [The tags slow the first screen] → they load in PostHog's gate, after the first screen; the page-delivery start-up budget (430 kB brotli) is unaffected because the tags are not bundled.
- [The CI check depends on GitHub's raw endpoint] → a fetch failure fails the check with a message naming the URL; rerunning the job is the remedy, and the catalogue is not duplicated into each repository.

## Migration Plan

**The entrance screen goes to the preview hostname first** (it replaces the way every in-app visitor enters, and only a real device shows it), and is promoted after the owner has checked it there from X and YouTube. The owner's check of the preview is the approval before archive for this part.

1. specification: catalogue entries and `config.yaml` rules merge first.
2. cloud-provisioning: Email Routing and DNS (owner confirms the destination), the PostHog key secret, then the ad ids in the prod ConfigMap once the owner has created the ad accounts.
3. backend: `ListPublished`, the sitemap and head tags, Reply-To and contacts; no migrations.
4. frontend: the rest; the ConfigMap ids must be live before the frontend release, or its start-up check fails.

Rollback: each piece is independent; turning off a tag means removing its id from the ConfigMap together with a frontend change that makes the id optional again.
