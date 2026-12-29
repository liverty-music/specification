# App Shell

## Purpose

Provides the application's outer shell: brand identity, animated screen changes, runtime configuration loading, an authentication guard for protected routes, and a consistent layout frame with tactile interaction feedback throughout the app.

## Requirements

### Requirement: Brand Identity Elements
The system SHALL display proper brand identity elements across the application.

#### Scenario: Page title displays service name
- **WHEN** any page is loaded
- **THEN** the HTML `<title>` SHALL include "Liverty Music" (e.g., "Liverty Music" or "Liverty Music - [Page Name]")
- **AND** the system SHALL NOT display default scaffold or template names (e.g., "Aurelia", "Vite", "React App")

#### Scenario: Favicon and PWA icons
- **WHEN** the application is loaded
- **THEN** the system SHALL display a brand favicon in the browser tab, served as PNG and ICO assets (no SVG favicon is required)
- **AND** the system SHALL provide an `apple-touch-icon` PNG for the iOS home screen
- **AND** the system SHALL provide a web app manifest with themed PNG icons (including a maskable variant) for Android and other PWA-compliant platforms
- **AND** the web app manifest SHALL NOT reference SVG icon assets

#### Scenario: Web app manifest declares the service name
- **WHEN** the web app manifest is served
- **THEN** the manifest `name` member SHALL be "Liverty Music"
- **AND** the manifest `short_name` member SHALL be "LivertyMusic"
- **AND** the `short_name` SHALL NOT be an abbreviation that omits part of the service name (e.g. "Liverty")
- **AND** consequently the installed PWA home-screen icon label SHALL present the service name rather than an abbreviation

#### Scenario: Theme color is consistent across HTML and manifest
- **WHEN** the application is loaded
- **THEN** the `theme-color` declared in the HTML `<head>` meta tag SHALL equal the `theme_color` declared in the web app manifest

### Requirement: `/config.json` SHALL conform to the runtime configuration schema

The runtime configuration document SHALL be a JSON object whose top-level shape exactly matches the app's runtime configuration schema. That schema SHALL be the single source of truth for the contract between the web app and any environment that serves `/config.json`. The schema fields SHALL include: `environment` (one of `dev | staging | prod`), `apiBaseUrl` (absolute https URL), `zitadelIssuer` (absolute https URL), `zitadelClientId` (non-empty string), `zitadelOrgId` (non-empty string), `vapidPublicKey` (non-empty string), `circuitBaseUrl` (string, MAY be empty when ZK circuits are unavailable in the environment), `previewArtistIds` (string array), `previewArtistNames` (string array, same length as `previewArtistIds`), and `logLevel` (one of `trace | debug | info | warn | error`). All fields except `circuitBaseUrl` (which MAY be empty) and the two `previewArtist*` arrays (which MAY be empty) are required-and-non-empty; the spec's "MAY be empty" carve-outs are exhaustive.

#### Scenario: Bootstrap validates required fields

- **WHEN** `/config.json` is fetched and parsed
- **AND** any of `apiBaseUrl`, `zitadelIssuer`, `zitadelClientId`, `zitadelOrgId`, `vapidPublicKey`, `environment`, or `logLevel` is missing, empty, or not a string of the expected shape
- **THEN** bootstrap SHALL throw an error naming the offending field
- **AND** the app SHALL NOT start
- **AND** the page SHALL render a minimal static error notice that surfaces the validation failure to the user

#### Scenario: Empty-string `circuitBaseUrl` disables ZK features

- **WHEN** `circuitBaseUrl` is present in the parsed config but is the empty string
- **THEN** bootstrap SHALL succeed (the field is required-present but MAY be empty per the schema)
- **AND** the zero-knowledge (ZK) proof feature SHALL treat the empty value as "circuits unavailable in this environment" and disable ZK features at the point of use without attempting any circuit fetch

#### Scenario: `previewArtistIds` and `previewArtistNames` length mismatch is rejected

- **WHEN** `/config.json` parses successfully
- **AND** `previewArtistIds.length` does not equal `previewArtistNames.length`
- **THEN** bootstrap SHALL throw an error naming the length-mismatch invariant
- **AND** the app SHALL NOT start
- **AND** the rendered error page SHALL state the observed lengths so the configuration can be corrected

### Requirement: Bootstrap failures SHALL surface a static error page

When any failure occurs between the page load and `Aurelia.start()` (network failure on `/config.json`, JSON parse error, schema validation failure, environment cross-check failure, or a script the app needs to start that cannot be loaded), the SPA SHALL replace the document body with a minimal static error page that identifies the failure category and (in non-production environments) the underlying error message. On it the screen SHALL say in Japanese that the app could not start, offer a button that reloads the page, and show text whose contrast with its background is at least 4.5:1, in the app's own colors. A request for `/config.json` that gets no complete answer within 5 seconds SHALL be reported as a timeout, not as a document that could not be read. The limit SHALL count only the time the answer takes to arrive: an answer that arrived within it SHALL be used, however long the app's own scripts and stylesheets take to load. When a script the app needs to start cannot be loaded and the device is online, the app SHALL first reload itself, at most once in 1 minute, and show the error page only when the script still cannot be loaded. When the script that reports this cannot be loaded either, the page is left to the browser's own reload. The error page SHALL NOT depend on any Aurelia-provided UI primitive, or on the script that failed to load.

#### Scenario: Network failure on /config.json shows error page

- **WHEN** `/config.json` fetch returns a non-2xx status or fails with a network error
- **THEN** the document body SHALL be replaced with a static error block
- **AND** the block SHALL say アプリを起動できませんでした and offer a button that reloads the page
- **AND** the block SHALL include the HTTP status or error class for diagnosis

#### Scenario: Schema validation failure shows error page

- **WHEN** `/config.json` parses successfully but fails the required-field validation
- **THEN** the document body SHALL be replaced with the static error block
- **AND** the block SHALL name the offending field

#### Scenario: Readable on the dark theme
- **WHEN** the error page is shown
- **THEN** its text has a contrast of at least 4.5:1 with the background

#### Scenario: Configuration request times out
- **WHEN** the request for `/config.json` gets no complete answer within 5 seconds
- **THEN** the error reports a timeout

#### Scenario: The app's files load slowly
- **WHEN** `/config.json` is answered within 5 seconds
- **AND** the app's scripts and stylesheets finish loading more than 5 seconds after the request started
- **THEN** the app starts with that configuration

#### Scenario: A script needed to start fails once
- **WHEN** a script the app needs to start cannot be loaded, the device is online, and it loads on the next attempt
- **THEN** the app reloads itself once and starts

#### Scenario: A script needed to start keeps failing
- **WHEN** a script the app needs to start cannot be loaded again after that reload, or the device is offline
- **THEN** the error page says アプリを起動できませんでした and offers a button that reloads the page
- **AND** the app does not reload by itself again

### Requirement: Auth hook guards all authenticated routes
The `AuthHook.canLoad` method SHALL enforce authentication on all routes except those with `data.auth === false`.

#### Scenario: Public route bypasses auth check
- **WHEN** `canLoad` is called with a route where `data.auth === false`
- **THEN** it SHALL return `true` without awaiting `authService.ready`

#### Scenario: Authenticated user on protected route
- **WHEN** `canLoad` is called for a protected route and `authService.isAuthenticated` is `true`
- **THEN** it SHALL return `true`

#### Scenario: Unauthenticated user redirected to welcome
- **WHEN** `canLoad` is called for a protected route and `authService.isAuthenticated` is `false`
- **THEN** it SHALL return the redirect path `/welcome`
- **AND** it SHALL show a toast notification

#### Scenario: Auth readiness is awaited before checking
- **WHEN** `canLoad` is called and `authService.ready` has not yet resolved
- **THEN** the method SHALL await `authService.ready` before checking `isAuthenticated`

### Requirement: Deduplicated auth token refresh on Unauthenticated errors

The auth retry interceptor SHALL intercept `Code.Unauthenticated` errors, attempt a silent OIDC token refresh, and retry the request. Concurrent `Unauthenticated` errors SHALL be deduplicated: if a token refresh is already in progress when another `Unauthenticated` error is received, the interceptor handling it SHALL await the in-progress refresh rather than issuing a new one, so that at most one refresh is initiated per expiry cycle.

#### Scenario: Silent refresh succeeds and request is retried
- **WHEN** a gRPC call returns `Code.Unauthenticated`
- **THEN** the interceptor SHALL call `signinSilent()` and retry the original request

#### Scenario: Silent refresh fails and user is redirected
- **WHEN** a gRPC call returns `Code.Unauthenticated` and Zitadel rejects the refresh token
- **THEN** the interceptor SHALL redirect to `/welcome`

#### Scenario: Non-auth errors pass through
- **WHEN** a gRPC call returns an error code other than `Unauthenticated`
- **THEN** the interceptor SHALL re-throw the error without interception

#### Scenario: Single RPC gets Unauthenticated
- **WHEN** one RPC returns `Unauthenticated` and no refresh is in progress
- **THEN** the interceptor SHALL call `signinSilent()` and await the result
- **AND** on success, retry the original RPC with the new access token
- **AND** when Zitadel rejects the refresh token, clear the user session and redirect to `/welcome`

#### Scenario: Multiple concurrent RPCs all get Unauthenticated
- **WHEN** two or more in-flight RPCs simultaneously receive `Unauthenticated`
- **THEN** exactly one `signinSilent()` request SHALL be sent to Zitadel
- **AND** all concurrent interceptors SHALL await the same refresh promise
- **AND** on success, each interceptor SHALL retry its original RPC with the new token
- **AND** when Zitadel rejects the refresh token, the user session SHALL be cleared and the user redirected to `/welcome`

#### Scenario: Connection cuts off a shared refresh
- **WHEN** one or more RPCs receive `Unauthenticated` and the connection cuts off the refresh they share
- **THEN** each interceptor SHALL re-throw the error of its RPC
- **AND** the user session SHALL be kept, without a redirect

#### Scenario: Subsequent expiry after refresh completes
- **WHEN** a token refresh completes and the singleton promise is cleared
- **AND** the new access token later expires
- **THEN** the next `Unauthenticated` response SHALL start a new `signinSilent()` call

### Requirement: Haptic feedback for meaningful confirmations

The app SHALL provide a shared haptic feedback capability (generalized from the discovery orb) and invoke it
on meaningful confirm actions (e.g. follow/unfollow confirmation) where supported by the platform. Haptics
SHALL be feature-detected and degrade silently where unavailable (e.g. iOS Safari lacks the Web Vibration
API), and SHALL never be the sole feedback for an action.

#### Scenario: Confirm action triggers haptic where supported

- **WHEN** a user completes a meaningful confirm action on a device that supports vibration
- **THEN** a short haptic pulse fires in addition to the visual feedback

#### Scenario: Graceful degradation without vibration support

- **WHEN** the platform does not support the Web Vibration API
- **THEN** the action still completes with full visual feedback and no error

### Requirement: Synchronous prelude remains in loading()
The synchronous setup a menu-tab route performs before fetching — toggling `isLoading`, restoring filters from URL query params, and hydrating persisted guest state — SHALL run inside `loading()` before the fetch routine is invoked, so this state is correct on the first render. The request `AbortController` is owned by the fetch routine (see "Re-entrant load"), not created separately in the `loading()` body, so there is a single owner and the routine never aborts a controller the `loading()` body just created.

#### Scenario: Prelude state is set before first paint
- **WHEN** `loading()` runs for a menu-tab route
- **THEN** `isLoading`, URL-derived filters, and hydrated guest state SHALL be assigned before the fetch routine is invoked
- **AND** the fetch routine's `AbortController` SHALL be created synchronously at the head of the routine (before its first await), so it exists before first paint
- **AND** the first render SHALL reflect that prelude state

#### Scenario: Re-entrant load aborts the prior request first
- **WHEN** a route's fetch routine runs while a previous request for that route is still in flight
- **THEN** the routine SHALL abort the previous `AbortController` and create a new one, then run the fetch with the new controller's signal (mirroring the existing `loadData()` pattern)
- **AND** a stale late response SHALL NOT overwrite state from the newer request

### Requirement: Overlay elements excluded from grid flow
All overlay custom elements (`pwa-install-prompt`, `toast-notification`, `error-banner`) SHALL be removed from normal document flow so they do not create implicit CSS Grid rows in the `app-shell` shell layout. The bottom navigation bar and page header SHALL stay pinned even under a standalone PWA pull-to-refresh / overscroll gesture, because the document root is a non-scrolling frame and scrolling is confined to inner scroll containers.

#### Scenario: Bottom nav stays at viewport bottom
- **WHEN** the timetable page has enough events to require scrolling (20+ concerts across multiple dates)
- **THEN** `bottom-nav-bar` SHALL remain visible and pinned at the bottom of the viewport at all times
- **AND** the `timetable-route` CE SHALL constrain all descendants to viewport height via a 2-layer height chain: `timetable-route` (grid, `block-size: 100%`) → `.concert-scroll` (scroll container, `overflow-block: auto`)
- **AND** no intermediate element between `au-viewport` and the scroll container SHALL have a rendered height exceeding the `au-viewport` height

#### Scenario: Bottom nav and header stay pinned after a pull-to-refresh gesture
- **WHEN** the app is running as an installed standalone PWA on the timetable
- **AND** the user performs a pull-to-refresh / downward overscroll gesture
- **THEN** the bottom navigation bar SHALL remain visible and pinned at the bottom of the viewport
- **AND** the page header (the "Timetable" title row) SHALL remain visible and pinned at the top of the viewport
- **AND** the document root SHALL NOT scroll to make the header and the bottom nav bar mutually exclusive on screen

#### Scenario: Stage header stays fixed above scrollable content
- **WHEN** the user scrolls the concert list downward
- **THEN** the stage header (HOME STAGE / NEAR STAGE / AWAY STAGE) SHALL remain fixed above the scrollable content
- **AND** the stage header SHALL be a `<header>` element that is a direct child of `timetable-route`, outside the `.concert-scroll` scroll container
- **AND** `timetable-route` SHALL use CSS Grid with named areas via the `grid-template` shorthand: `"stage-home stage-near stage-away" auto` / `"lane-home lane-near lane-away" minmax(0, 1fr)` / `1fr 1fr 1fr`
- **AND** the stage header SHALL use `grid-template-columns: subgrid` with `grid-column: stage-home / stage-away` (named area implicit lines)
- **AND** the scroll container and all intermediate elements (`.concert-scroll`, `.date-group-list`, `li`, `.lane-grid`) SHALL use `grid-template-columns: subgrid` to propagate the 3-column layout from the root grid

#### Scenario: Scroll container is properly constrained
- **WHEN** concert data overflows the viewport
- **THEN** the `.concert-scroll` element's `scrollHeight` SHALL be greater than its `clientHeight`
- **AND** the scroll container SHALL be the only element in the height chain whose content is taller than itself; the page around it fills the viewport exactly, so it has nothing to scroll
- **AND** the scroll container SHALL declare `overscroll-behavior: contain` so a scroll-boundary bounce does not chain into the document root

#### Scenario: Overlay elements remain functional
- **WHEN** an overlay element activates (e.g., toast notification, error banner)
- **THEN** the overlay SHALL render correctly via the browser top-layer API, unaffected by the flow removal

### Requirement: Document root is a non-scrolling frame
The document root (`html` and `body`) SHALL be a non-scrolling frame so that it is never a scroll source and native overscroll gestures (pull-to-refresh) in a standalone PWA cannot shift the shell chrome. All scrolling SHALL be confined to inner scroll containers. The app shell SHALL stay where it is when something scrolls the document, whether the cause is a gesture, a script, or the scroll range the browser adds to the document while a screen change runs.

#### Scenario: Root elements do not scroll
- **WHEN** the application is loaded in any route
- **THEN** `html` and `body` SHALL declare a definite height (`block-size: 100%`)
- **AND** `html` and `body` SHALL declare `overflow: hidden`
- **AND** `body` SHALL NOT declare `min-block-size: 100dvh` (or any rule that makes `body` taller than the visible viewport and thus a scroll source)
- **AND** the `app-shell` grid SHALL remain the single height owner at `block-size: 100dvh`

#### Scenario: Overscroll gesture does not chain to the document
- **WHEN** the user performs a pull-to-refresh or overscroll gesture in the installed standalone PWA
- **THEN** `html` and `body` SHALL declare `overscroll-behavior: none`
- **AND** the document SHALL NOT scroll, bounce, or trigger a native pull-to-refresh reload
- **AND** the bottom navigation bar and the page header SHALL both remain visible and pinned in their positions

#### Scenario: Inner scroll container contains its overscroll
- **WHEN** the user scrolls the concert list to its top or bottom boundary
- **THEN** the concert scroll container SHALL declare `overscroll-behavior: contain`
- **AND** the scroll SHALL NOT chain into the document root

#### Scenario: A screen change in a browser tab does not move the shell
- **WHEN** the fan switches to a tab while the page is open in a browser tab whose address bar makes the area captured for the change taller than the visible viewport, and the new screen scrolls its own list to the place the fan left it
- **THEN** the document's scroll position SHALL stay at 0 in every frame of the change
- **AND** the top edge of the bottom navigation bar and the top edge of the page header SHALL stay at the same position in every frame of the change

#### Scenario: A script scrolling the document does not move the shell
- **WHEN** a script scrolls the document while the browser has given it extra scroll range, as it does during a screen change in a browser tab whose address bar makes the captured area taller than the visible viewport
- **THEN** the top edge of the bottom navigation bar and the top edge of the page header SHALL stay at the same position in every frame

### Requirement: A request that gets no answer fails within a bounded time

Every request the web apps (fan, admin, organizer) send to the backend SHALL fail after the default request timeout if no answer arrives, and the failure SHALL reach the user through the normal error display rather than leaving the screen waiting. The timeout is read from `/config.json`; when it is missing or not a positive number, it is 10 seconds and the app still starts. A timed-out request is not retried automatically.

#### Scenario: Backend does not answer

- **WHEN** a request gets no answer within the default timeout
- **THEN** it fails with DeadlineExceeded and the user sees the error

#### Scenario: Backend answers in time

- **WHEN** a request is answered within the default timeout
- **THEN** the answer is used unchanged

#### Scenario: No valid timeout configured

- **WHEN** `/config.json` has no timeout or a non-positive one
- **THEN** the timeout is 10 seconds and the app starts normally

### Requirement: Push subscription recovered on launch

When the app opens, and again whenever the Service Worker reports that the browser's push subscription changed, the app SHALL check, for a signed-in fan whose account is loaded and who has granted notification permission, whether the server still has the browser's push subscription (PushSubscriptionService.Get). When the server answers NotFound, the app SHALL register the subscription again (PushSubscriptionService.Create) without asking the fan. When permission is not granted, the app SHALL do nothing and SHALL NOT show a permission prompt.

#### Scenario: Server lost the subscription

- **WHEN** a signed-in fan with notifications allowed opens the app and the server no longer has the browser's subscription
- **THEN** the subscription is registered again and the fan keeps receiving pushes without re-enabling them

#### Scenario: Permission not granted

- **WHEN** the fan has not granted notification permission
- **THEN** nothing is registered and no prompt is shown

### Requirement: Press is acknowledged by a state layer and shape morph

Tappable controls (buttons and interactive cards) across the app SHALL
acknowledge a press within the short motion band while they are pressed: a
state layer over the control, in the control's content colour at the shared
pressed opacity (Material 3 "States"), that clears on release. A common button
SHALL also morph its corners toward square while pressed (Material 3 button
"Shape morph"). No control SHALL scale when pressed, with one exception: the
handle of a toggle switch grows while pressed (see the Settings route's switch
requirement). Material 3 defines no press scale for any other control. The
acknowledgement SHALL be expressed in stylesheets keyed off
the pressed state, so it costs nothing until a control is pressed and adds no
per-control work when a screen is built. The clickable hit area SHALL stay
stable while the visual shape changes.

#### Scenario: Pressing a control shows the state layer and shape change

- **WHEN** a user presses a button or tappable card
- **THEN** a state layer appears over it and clears on release
- **AND** a common button's corners become smaller (more square) and return on
  release, while a card keeps its shape
- **AND** no control other than a toggle switch's handle changes its size (no scale)

#### Scenario: Hit target is preserved during the shape change

- **WHEN** the shape change animates
- **THEN** the interactive/clickable bounds remain unchanged and the target
  stays at least 48px

#### Scenario: Reduced motion still acknowledges

- **WHEN** `prefers-reduced-motion: reduce` is set
- **THEN** the shape change is not animated but the state layer still confirms
  the press

#### Scenario: Building a screen does no press-related work

- **WHEN** a screen with many tappable cards is built
- **THEN** no work SHALL be performed per control for press acknowledgement
  until a control is pressed

### Requirement: Screen changes follow their navigation level

Every change of the screen shown SHALL animate according to the kind of navigation it is, so the fan sees one screen give way to the next instead of a cut. The navigation bar and the page header SHALL stay in place without fading or moving, whichever screen the change leaves or opens.

- **Switching between the tabs of the bottom navigation bar** is a top-level change: the outgoing route SHALL fade out quickly and only then the incoming route SHALL fade in, so that the two are not both visible at full strength. Nothing slides, because top-level destinations are not related to each other and the fan cannot swipe between them. The whole change SHALL take 200 ms or less.
- **Opening a screen from inside a page, and going back from it** (for example opening a concert's page from the timetable, opening the link of a notification, or moving from a region to its prefectures inside a sheet) is a forward or backward change: the outgoing screen SHALL fade out and the incoming screen SHALL fade in, completing within 500 ms. Going back SHALL use the same motion as going forward.

The first screen shown when the app opens (the first load, a deep link or a redirect from the first address) SHALL be shown without animation; a redirect during a later navigation is part of that screen change. Under reduced motion every animated screen change SHALL be a short fade of 100 ms or less and SHALL NOT include any movement.

#### Scenario: Tab switch

- **WHEN** the fan taps the My Artists tab while the Timetable is shown
- **THEN** the Timetable fades out first and My Artists fades in after it, within 200 ms in total
- **AND** the two routes are not both at full opacity at the same time
- **AND** the navigation bar and the page header do not fade

#### Scenario: Route change from inside a page

- **WHEN** the fan opens a concert's concert page from the timetable
- **THEN** the timetable fades out and the concert page fades in, within 500 ms
- **AND** the navigation bar and the page header do not fade

#### Scenario: Going back

- **WHEN** the fan goes back from the concert page to the timetable
- **THEN** the concert page fades out and the timetable fades in, within 500 ms, with the same motion as going forward

#### Scenario: Drilling into a sheet's next level

- **WHEN** the fan picks a region in the area sheet and its prefectures replace the regions
- **THEN** the regions fade out and the prefectures fade in, within 500 ms, and going back uses the same motion

#### Scenario: Redirect and first load

- **WHEN** the app opens, at a deep link or through a redirect from the first address
- **THEN** the first route is shown without animation
- **AND** a redirect during a later navigation is part of that screen change and moves as it does

#### Scenario: Reduced motion preference

- **WHEN** the fan has asked the system for reduced motion and taps another tab or opens a concert page
- **THEN** the new route is shown through a fade of 100 ms or less, with no movement

#### Scenario: Into the Timetable from another tab

- **WHEN** the fan taps the Timetable tab while My Artists, Discovery or Tickets is shown
- **THEN** the navigation bar's top edge stays at the same position in every frame of the change

### Requirement: The fan web app served from the preview address calls the preview API

Production serves a release the owner holds (a GitHub pre-release) on a preview address before fans receive it: the fan web app at `https://preview.liverty-music.app` and the fan API at `https://api.preview.liverty-music.app`. A release that is not held goes live at once, and the preview address then shows the same release. When the fan web app is loaded from the preview address, it SHALL send every request to the preview API address, whatever `apiBaseUrl` in `/config.json` says, so that a held web app is always checked together with the held API it will run beside. The same files serve the production address after the release is promoted, so the choice SHALL be made from the address the page was loaded from and not from a value fixed in `/config.json`.

When the page is loaded from any other address, `apiBaseUrl` from `/config.json` SHALL be used as before.

The environment check that compares `/config.json`'s `environment` with the address SHALL treat the preview address as a production address: a production configuration passes, and any other `environment` stops startup with the same error page as any other mismatch.

#### Scenario: Loaded from the preview address

- **WHEN** the fan web app is loaded from `https://preview.liverty-music.app`
- **AND** `/config.json` has `apiBaseUrl` `https://api.liverty-music.app`
- **THEN** every request the app sends to the backend goes to `https://api.preview.liverty-music.app`

#### Scenario: Loaded from the production address

- **WHEN** the fan web app is loaded from `https://liverty-music.app`
- **THEN** every request the app sends to the backend goes to the `apiBaseUrl` of `/config.json`

#### Scenario: Production configuration on the preview address

- **WHEN** the fan web app is loaded from `https://preview.liverty-music.app`
- **AND** `/config.json` has `environment` `prod`
- **THEN** startup continues

#### Scenario: Other environment's configuration on the preview address

- **WHEN** the fan web app is loaded from `https://preview.liverty-music.app`
- **AND** `/config.json` has `environment` `dev`
- **THEN** startup stops with the static error page naming the environment mismatch

### Requirement: Every page's content can be reached by scrolling

The app shell SHALL let the fan scroll to the end of every page's content, whatever the screen's height. The page header and the bottom navigation bar SHALL stay where they are, and the document root SHALL NOT scroll. A page that keeps a part fixed and scrolls another part SHALL behave as its own requirements say.

#### Scenario: A page taller than the screen

- **WHEN** a signed-in fan opens the delete-account page on a screen too short to show all of it
- **THEN** the fan can scroll until its last control is fully visible

#### Scenario: Every page on a short screen

- **WHEN** any page of the app is shown on a 390 × 300 px screen
- **THEN** the fan can scroll until the last text or control of the page is fully visible

#### Scenario: An empty page on a short screen

- **WHEN** a fan who follows no artist opens My Artists or the Timetable on a 390 × 300 px screen
- **THEN** the fan can scroll to the whole of the message, from its first line to its last control

#### Scenario: The shell stays in place

- **WHEN** the fan scrolls a page to its end
- **THEN** the page header and the bottom navigation bar, where the page shows them, have not moved

#### Scenario: A newly opened page starts at its top

- **WHEN** the fan scrolls a page down and then opens another page
- **THEN** the other page is shown from its top

### Requirement: Route content ends above a docked control

A control that a screen docks at its bottom edge (the Done bar of My Artists' edit mode) SHALL sit directly above the navigation bar, and while it is shown the area in which the route renders SHALL end at the control's top edge, so that no route content lies under it and nothing else covers it. Routes SHALL NOT compute the control's offset themselves. While no control is docked, the area SHALL end at the navigation bar.

#### Scenario: Last row clears the Done bar
- **WHEN** a fan in edit mode on My Artists scrolls to the end of the list
- **THEN** the last artist row lies entirely above the Done bar's top edge
- **AND** a tap at the Done button's centre reaches the Done button

#### Scenario: Nothing docked
- **WHEN** no control is docked
- **THEN** the route area ends at the navigation bar's top edge

### Requirement: The install dialog shows what the app offers

The web app manifest SHALL give browsers that show a richer install dialog (Chrome on Android) a Japanese description and phone-sized screenshots, so that a fan deciding to install sees what the app does.

The manifest `description` SHALL read 「ホーム画面からワンタップで、好きなアーティストの新着ライブをすぐチェック。公式サイトや SNS のパトロールはもう終わり。Liverty Music が追う。あなたは行くだけ。」, at most 324 characters, and SHALL NOT state that installing is needed to receive notifications.

The manifest SHALL list exactly three screenshots, all for phones (`form_factor` `narrow`), as PNG images of one size, 824 × 1830 px, in this order and with these labels:

| # | screen | label |
|---|---|---|
| 1 | Discovery | 気になるアーティストをタップしてフォロー。好きなアーティストがどんどん見つかる |
| 2 | Timetable | 好きなアーティストのライブがタイムテーブルに集合。HOME・NEAR・AWAY で遠征もひと目でわかる |
| 3 | Notifications | 新着ライブはすぐお知らせ。もうライブは見逃さない |

The Discovery screenshot SHALL show the field a first visit shows a fan in Japan at the screenshot's width: the Artists ArtistUseCase.ListTop listed for Japan when the screenshots were taken, in its order, as many as the field holds (50 at 412 CSS px), leaving out Liverty Music Band, the test Artist of the production checks. The Timetable and Notifications screenshots SHALL show the welcome preview's artists and shows that existed for them when the screenshots were taken. No screenshot SHALL show any fan's own data. No screenshot for wide (desktop) screens SHALL be listed.

#### Scenario: Installing from the install card on an Android phone

- **WHEN** a signed-in fan on Chrome for Android taps the install card's Install button and the browser opens its install dialog
- **THEN** the dialog shows the three screenshots in the order Discovery, Timetable, Notifications
- **AND** the dialog shows the description 「ホーム画面からワンタップで、好きなアーティストの新着ライブをすぐチェック。…」

#### Scenario: Every screenshot meets the browser's limits

- **WHEN** the web app manifest is served
- **THEN** each of its three screenshots is a 824 × 1830 px PNG whose declared size and type match the image served, with `form_factor` `narrow` and a non-empty label
- **AND** the manifest lists no other screenshot

#### Scenario: Screenshots carry no fan's data

- **WHEN** a person looks at any of the three screenshots
- **THEN** Discovery shows a full field of the artists Liverty Music listed for a fan in Japan at the time the screenshots were taken, without Liverty Music Band
- **AND** Timetable and Notifications show only the welcome preview's artists, and their shows are real shows of theirs at that time
- **AND** no name, email address, ticket or other data of a real fan appears

### Requirement: A guest's screen reads nothing that needs an account

A device that keeps no session SHALL call no operation that needs an account, on any screen it can open, including a screen opened by its address. Tickets SHALL show its invitation. A screen that is a signed-in fan's only SHALL send the guest away before it loads: the checkout and the lottery and resale entry screens of a concert to that concert's page, the resale entries and an order to Tickets, and the identity verification return to the Timetable. A fan whose session is kept on the device SHALL NOT be treated as a guest, also while an expired token cannot be renewed, as on an offline start.

#### Scenario: A guest's screen reads nothing that needs an account

- **WHEN** a guest opens any screen by its address
- **THEN** no operation that needs an account is called

#### Scenario: A guest opens a checkout address

- **WHEN** a guest opens the address of a concert's checkout
- **THEN** the concert's page is shown

#### Scenario: An offline fan with an expired token

- **WHEN** a fan whose stored token has expired opens Tickets without a connection
- **THEN** the tickets saved on the device are shown

### Requirement: Every fan screen has one main landmark
Each screen of the fan app SHALL expose exactly one main landmark, so that a screen reader can jump to the screen's content. The route component SHALL provide it: either a `<main>` element, or `role="main"` on the route's host element when its template has no single root element. The app shell SHALL NOT provide a second one around the route outlet.

#### Scenario: A fan screen has exactly one main landmark
- **WHEN** any route of the fan app is rendered, including the screens without the shell's chrome (`/welcome`, `/legal/*`)
- **THEN** the document SHALL contain exactly one `<main>` element or element with `role="main"`

### Requirement: Every list is read as a list
Every list on every screen, sheet and dialog of the fan app SHALL be exposed to a screen reader as a list with its items in each supported browser, whether or not the list shows bullets or numbers.

#### Scenario: A list that shows no bullets
- **WHEN** a screen reader reaches a list of the fan app that shows no bullets or numbers, outside the navigation
- **THEN** it is announced as a list, in Safari too

#### Scenario: Filter sheet choices
- **WHEN** a fan opens the Timetable's filter sheet with a screen reader
- **THEN** the artist choices and the ticket status choices are each announced as a list

### Requirement: An entry script that throws surfaces the static error page
When the entry script (the script the page names to start the app) is loaded but throws while it runs, or the browser cannot parse it, the app SHALL show the static error page of "Bootstrap failures SHALL surface a static error page", with the error's type as the failure category. The app SHALL NOT reload itself for it, because the same script would throw again.

#### Scenario: The entry script throws
- **WHEN** the entry script is loaded and throws a TypeError before the app starts
- **THEN** the error page says アプリを起動できませんでした and offers a button that reloads the page
- **AND** the app does not reload by itself

#### Scenario: The browser cannot parse the entry script
- **WHEN** the entry script uses syntax the browser does not know
- **THEN** the error page says アプリを起動できませんでした and offers a button that reloads the page

### Requirement: A failed start is reported to the team
When the app shows the static error page, it SHALL send one error report, whether the fan has analytics on or off. Sending it SHALL need no further file of the app, and a report that cannot be sent SHALL leave the error page as it is. While the app reloads itself for a file that could not be loaded, it SHALL show no error page and send no report. An app whose configuration names no error-reporting service (a local build) SHALL send nothing.

#### Scenario: The entry script cannot be loaded
- **WHEN** the entry script cannot be loaded, and again after the app's own reload
- **THEN** one error report is sent, and it names that file

#### Scenario: The entry script throws while it runs
- **WHEN** the entry script throws a TypeError before the app starts
- **THEN** one error report is sent with the type, the message and the stack of that error

#### Scenario: The configuration cannot be loaded
- **WHEN** the request for `/config.json` is answered with status 404
- **THEN** one error report is sent, and its message names `config.json` and the status

#### Scenario: The configuration is not valid JSON
- **WHEN** `/config.json` holds a comma too many, so that no fan's app can read it, and still names the error-reporting service
- **THEN** one error report is sent, and its message names `config.json`

#### Scenario: The opened screen's file cannot be loaded
- **WHEN** the file of the screen the fan opens the app on cannot be loaded, and again after the app's own reload
- **THEN** one error report is sent

#### Scenario: A reload repairs the start
- **WHEN** a file the app needs to start cannot be loaded, and the app's own reload loads it
- **THEN** the app starts and no error report is sent

#### Scenario: Analytics off
- **WHEN** a fan who turned analytics off in Settings opens the app and it fails to start
- **THEN** one error report is sent, with the same content as with analytics on

#### Scenario: The report cannot be sent
- **WHEN** the app fails to start and the error-reporting service does not answer
- **THEN** the error page is shown with its reload button

### Requirement: The report of a failed start says what failed and identifies nobody
The report SHALL carry the error's type, message and stack, its source ("entry script error" or "bootstrap error", which is every later failure), the app's release, whether the app runs installed or in a browser tab, and the current address without its query, fragment and the ID of an order, with whether it had a `ref` key. Tokens SHALL be redacted as in every error report. It SHALL carry no ID of the fan or the device, and the app SHALL store nothing for it.

#### Scenario: Report of a released app
- **WHEN** release v1.216.0 fails to start in a browser tab because its entry script cannot be loaded
- **THEN** the report states the source "entry script error", release v1.216.0 and that the app runs in a browser tab

#### Scenario: Address with a referral code
- **WHEN** the app fails to start on `/welcome?from=push&ref=member-a&code=secret`
- **THEN** the report's address is `/welcome` on the app's origin, the report states that a `ref` key was present, and it contains neither `member-a` nor `secret`

#### Scenario: Two failed starts of one device
- **WHEN** the app fails to start, the fan taps the reload button and it fails again
- **THEN** two reports are sent, and they have no ID in common
