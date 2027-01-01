## Why

The fan web app opens to the public this month, with ads on X and YouTube aimed at music fans. A launch review of the app on 2026-12-09 found gaps that cost the most when they are found after the ads start: the ad platforms cannot learn who signed up, a guest who follows artists inside the X or YouTube in-app browser loses every follow when the link is opened again in the usual browser, shared links cannot be traced back to the share, search engines get almost nothing to index, the only contact address is the owner's personal one, and several key moments (the first Timetable with concerts, the follow limit, sign-in results, account deletion) are not measured at all. Nothing keeps new screens from shipping unmeasured: the event catalogue claims a CI check that does not exist.

## What Changes

- **In-app browser handoff.** When a guest in an in-app browser starts onboarding from Welcome, or is about to follow on a Concert page, a dialog offers to open the same address in the device's usual browser before any follow exists, so nothing is lost. The fan may also continue where they are.
- **Ad measurement.** The Google tag and the X Pixel load with the fan's Analytics consent and report a completed sign-up as a conversion, so each ad platform can optimise delivery and the two can be compared. Ad click identifiers (`gclid`, `twclid`) travel with analytics events like campaign values do, and the fan's first ones are kept.
- **Sharing that spreads and can be traced.** Every link the app shares carries campaign values that name the share. Settings gets a 友達に教える (Tell a friend) row that shares the app, and Timetable gets a share action that makes an image of the fan's upcoming concerts with the app's address. The ticket image share is measured.
- **Search engines.** `robots.txt` and `sitemap.xml` are served for real (today both return the app's HTML). Concert pages carry a title, description, canonical address and Event structured data in the served HTML; pages that need an account are not indexed.
- **Support contact.** A support address, `support@liverty-music.app`, replaces the owner's personal address everywhere a fan sees one (Settings, the error banner, the legal pages, the 特商法 表記), and is the Reply-To of the app's emails.
- **Help that answers questions in place.** No FAQ page: the help sheets of Discovery, Timetable and My Artists are brought up to date (follow limit, plans, sharing) and each ends with how to contact support.
- **Measurement gaps closed.** New events for the first Timetable with concerts, the follow limit sheet and plan choice, failed sign-ins and sign-ups, and account deletion, and the screen a guest's follow came from; the sign-in identify gap (31 sign-ups, 18 identified) is found and fixed.
- **Measurement stays complete.** The OpenSpec proposal and design instructions ask how each new screen or action is measured; frontend and backend CI fail on an event constant the catalogue does not list; a weekly job compares the events PostHog receives with the catalogue and opens an issue for events never received or not listed.
- **Privacy Policy.** The 外部送信 (external transmission) disclosure names the Google and X tags, what they send and how to turn them off.

## Capabilities

### New Capabilities

- `components/infrastructure/fan/web/global/browser-handoff`: the dialog that moves a guest from an in-app browser to the usual browser before a follow can be lost.
- `components/infrastructure/fan/web/global/ad-measurement`: the ad platforms' tags, when they load and what they report.
- `components/infrastructure/fan/web/global/search-indexing`: `robots.txt`, `sitemap.xml`, and what the served HTML tells search engines.
- `components/usecase/concert/list-published`: lists the Concerts that have a public Concert page, for the sitemap. It relies on Concert.List unchanged (whole catalog) and filters by the Concert's existing publish state and the Series' visibility; neither entity changes.
- `stories/recommend-liverty-music-to-a-friend`: a fan shares the app, their timetable or a concert, and the friend's visit is traced to that share.

### Modified Capabilities

- `components/infrastructure/fan/web/global/analytics`: click identifiers travel like campaign values; the newly measured moments.
- `components/infrastructure/fan/web/global/link-preview`: the served Concert page HTML also carries what search engines read.
- `components/infrastructure/fan/web/global/legal-document`: the 外部送信 disclosure and the support address.
- `components/infrastructure/fan/web/global/error-banner`: the report email goes to the support address.
- `components/infrastructure/fan/web/global/page-help`: up-to-date content and a contact section.
- `components/infrastructure/fan/web/route/welcome`: `[Get Started]` reaches Discovery through the handoff dialog in an in-app browser; when the onboarding-started event is sent.
- `components/infrastructure/fan/web/route/concert`: shared links carry the share's campaign values.
- `components/infrastructure/fan/web/route/timetable`: share an image of upcoming concerts.
- `components/infrastructure/fan/web/route/settings`: the Contact row uses the support address; the 友達に教える row.
- `components/infrastructure/fan/web/route/tickets`: the ticket image share is measured.

## Impact

- **frontend**: in-app browser detection and dialog (Welcome, Concert page), ad tags behind Analytics consent and the Content Security Policy in `Caddyfile`, share URLs, Timetable image share, Settings rows, help copy, analytics events, `robots.txt`, support address, the CI catalogue check.
- **backend**: `sitemap.xml` and the search fields of the Concert page HTML (the link preview endpoint), `ConcertUseCase.ListPublished`, Reply-To on emails, contact addresses in the Web Push subject and music-catalog User-Agents, the CI catalogue check.
- **cloud-provisioning**: inbound mail for `support@liverty-music.app` (Cloudflare Email Routing, MX and SPF records), the backend's Reply-To setting and the ad tag ids in the prod ConfigMaps, the PostHog key for the weekly job.
- **specification**: `docs/analytics/event-catalog.md`, `openspec/config.yaml` rules, the weekly PostHog comparison workflow.
- **Owner**: creating the Google Ads and X Ads accounts and giving their tag ids, verifying the forwarding destination of the support address, and checking the in-app browsers of X and YouTube on an Android phone.
- **Related in-flight changes**: `payments-legal-compliance` owns the Privacy Policy's Stripe disclosure; this change touches only the 外部送信 section. `cap-follows-with-fan-plans` owns the follow limit and the Plan screen, both already in production: the Plan screen (`src/routes/plan/`, added in frontend `fe8cf9a6`) is in v1.190.2, the image the prod overlay pins on 2026-12-09, and that change's tasks 7.3 and 9.8 are checked in the store's working copy, where `/opsx:apply` records progress uncommitted; this change adds analytics events to them and help text that describes them, in that change's words.
- Out of scope (decided 2026-12-09): first-load speed (frontend#1224), how paid plans are offered at launch, in-app NPS or review prompts. Production operations (capacity, monitoring, Stripe livemode readiness) are the sibling change `prepare-production-for-public-launch`.
