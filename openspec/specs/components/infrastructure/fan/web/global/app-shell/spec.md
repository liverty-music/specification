# App Shell

## Purpose

What a fan sees of the app as a whole: its name and icons, how it starts and says it could not, the header and navigation bar that stay in place, how screens change and how a press or a confirmed action is felt.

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

### Requirement: Bootstrap failures SHALL surface a static error page

When any failure occurs between the page load and `Aurelia.start()` (network failure on `/config.json`, JSON parse error, schema validation or environment cross-check failure, or a script the app needs to start that cannot be loaded), the SPA SHALL replace the document body with a static error page that identifies the failure category and (in non-production environments) the underlying error message. It SHALL NOT depend on any Aurelia-provided UI primitive, or on the script that failed to load.

#### Scenario: Network failure on /config.json shows error page

- **WHEN** `/config.json` fetch returns a non-2xx status or fails with a network error
- **THEN** the document body SHALL be replaced with a static error block
- **AND** the block SHALL say アプリを起動できませんでした and offer a button that reloads the page
- **AND** the block SHALL include the HTTP status or error class for diagnosis

#### Scenario: Schema validation failure shows error page

- **WHEN** `/config.json` parses successfully but fails the required-field validation
- **THEN** the document body SHALL be replaced with the static error block
- **AND** the block SHALL name the offending field

### Requirement: The static error page can be read and offers a reload

The static error page SHALL say in Japanese that the app could not start, offer a button that reloads the page, and show text whose contrast with its background is at least 4.5:1, in the app's own colors.

#### Scenario: Readable on the dark theme
- **WHEN** the error page is shown
- **THEN** its text has a contrast of at least 4.5:1 with the background

### Requirement: The request for the configuration times out after 5 seconds

A request for `/config.json` that gets no complete answer within 5 seconds SHALL be reported as a timeout, not as a document that could not be read. The limit SHALL count only the time the answer takes to arrive: an answer that arrived within it SHALL be used, however long the app's own scripts and stylesheets take to load.

#### Scenario: Configuration request times out
- **WHEN** the request for `/config.json` gets no complete answer within 5 seconds
- **THEN** the error reports a timeout

#### Scenario: The app's files load slowly
- **WHEN** `/config.json` is answered within 5 seconds
- **AND** the app's scripts and stylesheets finish loading more than 5 seconds after the request started
- **THEN** the app starts with that configuration

### Requirement: The app reloads itself once when a script it needs to start is missing

When a script the app needs to start cannot be loaded and the device is online, the app SHALL first reload itself, at most once in 1 minute, and show the static error page only when the script still cannot be loaded. When the script that reports this cannot be loaded either, the page is left to the browser's own reload.

#### Scenario: A script needed to start fails once
- **WHEN** a script the app needs to start cannot be loaded, the device is online, and it loads on the next attempt
- **THEN** the app reloads itself once and starts

#### Scenario: A script needed to start keeps failing
- **WHEN** a script the app needs to start cannot be loaded again after that reload, or the device is offline
- **THEN** the error page says アプリを起動できませんでした and offers a button that reloads the page
- **AND** the app does not reload by itself again

### Requirement: A request that gets no answer fails within a bounded time

Every request the web apps (fan, admin, organizer) send to the backend SHALL fail after the default request timeout if no answer arrives, and the failure SHALL reach the user through the normal error display rather than leaving the screen waiting. The timeout is read from `/config.json`; when it is missing or not a positive number, it is 10 seconds and the app still starts. A timed-out request is not retried automatically, except where a screen's own spec asks for a second attempt.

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

When the app opens, and again whenever the Service Worker reports that the browser's push subscription changed, the app SHALL check, for a signed-in fan whose account is loaded and who has granted notification permission, whether the server still has the browser's push subscription (PushSubscriptionService.Get). When the server answers NotFound, the app SHALL register the subscription again (PushSubscriptionService.Create) without asking the fan.

#### Scenario: Server lost the subscription

- **WHEN** a signed-in fan with notifications allowed opens the app and the server no longer has the browser's subscription
- **THEN** the subscription is registered again and the fan keeps receiving pushes without re-enabling them

### Requirement: No push recovery without permission

When the fan has not granted notification permission, the app SHALL do nothing to recover the push subscription and SHALL NOT show a permission prompt.

#### Scenario: Permission not granted

- **WHEN** the fan has not granted notification permission
- **THEN** nothing is registered and no prompt is shown

### Requirement: Press is acknowledged by a state layer and shape morph

Tappable controls (buttons and interactive cards) across the app SHALL
acknowledge a press within the short motion band while they are pressed: a
state layer over the control, in the control's content colour at the shared
pressed opacity (Material 3 "States"), that clears on release. A common button
SHALL also morph its corners toward square while pressed (Material 3 button
"Shape morph"). The clickable hit area SHALL stay
stable while the visual shape changes.

#### Scenario: Hit target is preserved during the shape change

- **WHEN** the shape change animates
- **THEN** the interactive/clickable bounds remain unchanged and the target
  stays at least 48px

#### Scenario: Reduced motion still acknowledges

- **WHEN** `prefers-reduced-motion: reduce` is set
- **THEN** the shape change is not animated but the state layer still confirms
  the press

### Requirement: No control scales when pressed

No control SHALL scale when pressed, with one exception: the
handle of a toggle switch grows while pressed (see the Settings route's switch
requirement). Material 3 defines no press scale for any other control.

#### Scenario: Pressing a control shows the state layer and shape change

- **WHEN** a user presses a button or tappable card
- **THEN** a state layer appears over it and clears on release
- **AND** a common button's corners become smaller (more square) and return on
  release, while a card keeps its shape
- **AND** no control other than a toggle switch's handle changes its size (no scale)

### Requirement: Acknowledging a press costs nothing until a press

The acknowledgement of a press SHALL be expressed in stylesheets keyed off
the pressed state, so it costs nothing until a control is pressed and adds no
per-control work when a screen is built.

#### Scenario: Building a screen does no press-related work

- **WHEN** a screen with many tappable cards is built
- **THEN** no work SHALL be performed per control for press acknowledgement
  until a control is pressed

### Requirement: Screen changes follow their navigation level

Every change of the screen shown SHALL animate according to the kind of navigation it is ("Switching tabs fades out, then in", "Opening a screen from a page and going back fade alike"), so the fan sees one screen give way to the next instead of a cut. The navigation bar and the page header SHALL stay in place without fading or moving, whichever screen the change leaves or opens.

#### Scenario: Into the Timetable from another tab

- **WHEN** the fan taps the Timetable tab while My Artists, Discovery or Tickets is shown
- **THEN** the navigation bar's top edge stays at the same position in every frame of the change

### Requirement: Switching tabs fades out, then in

Switching between the tabs of the bottom navigation bar is a top-level change: the outgoing route SHALL fade out quickly and only then the incoming route SHALL fade in, so that the two are not both visible at full strength. Nothing slides, because top-level destinations are not related to each other and the fan cannot swipe between them. The whole change SHALL take 200 ms or less.

#### Scenario: Tab switch

- **WHEN** the fan taps the My Artists tab while the Timetable is shown
- **THEN** the Timetable fades out first and My Artists fades in after it, within 200 ms in total
- **AND** the two routes are not both at full opacity at the same time
- **AND** the navigation bar and the page header do not fade

### Requirement: Opening a screen from a page and going back fade alike

Opening a screen from inside a page, and going back from it (for example opening a concert's page from the timetable, opening the link of a notification, or moving from a region to its prefectures inside a sheet) is a forward or backward change: the outgoing screen SHALL fade out and the incoming screen SHALL fade in, completing within 500 ms. Going back SHALL use the same motion as going forward.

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

### Requirement: The first screen is shown without animation

The first screen shown when the app opens (the first load, a deep link or a redirect from the first address) SHALL be shown without animation; a redirect during a later navigation is part of that screen change.

#### Scenario: Redirect and first load

- **WHEN** the app opens, at a deep link or through a redirect from the first address
- **THEN** the first route is shown without animation
- **AND** a redirect during a later navigation is part of that screen change and moves as it does

### Requirement: Screen changes under reduced motion

Under reduced motion every animated screen change SHALL be a short fade of 100 ms or less and SHALL NOT include any movement.

#### Scenario: Reduced motion preference

- **WHEN** the fan has asked the system for reduced motion and taps another tab or opens a concert page
- **THEN** the new route is shown through a fade of 100 ms or less, with no movement

### Requirement: The fan web app served from the preview address calls the preview API

Production serves a release the owner holds (a GitHub pre-release) on a preview address before fans receive it: the fan web app at `https://preview.liverty-music.app` and the fan API at `https://api.preview.liverty-music.app`. A release that is not held goes live at once, and the preview address then shows the same release. When the fan web app is loaded from the preview address, it SHALL send every request to the preview API address, whatever `apiBaseUrl` in `/config.json` says.

#### Scenario: Loaded from the preview address

- **WHEN** the fan web app is loaded from `https://preview.liverty-music.app`
- **AND** `/config.json` has `apiBaseUrl` `https://api.liverty-music.app`
- **THEN** every request the app sends to the backend goes to `https://api.preview.liverty-music.app`

### Requirement: The address the page was loaded from chooses the API

A held web app is always checked together with the held API it will run beside, and the same files serve the production address after the release is promoted, so the choice of the API address SHALL be made from the address the page was loaded from and not from a value fixed in `/config.json`. When the page is loaded from any other address than the preview address, `apiBaseUrl` from `/config.json` SHALL be used as before.

#### Scenario: Loaded from the production address

- **WHEN** the fan web app is loaded from `https://liverty-music.app`
- **THEN** every request the app sends to the backend goes to the `apiBaseUrl` of `/config.json`

### Requirement: The preview address passes as a production address

The environment check that compares `/config.json`'s `environment` with the address SHALL treat the preview address as a production address: a production configuration passes, and any other `environment` stops startup with the same error page as any other mismatch.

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

The web app manifest SHALL give browsers that show a richer install dialog (Chrome on Android) phone-sized screenshots and a Japanese `description`, so that a fan deciding to install sees what the app does: 「ホーム画面からワンタップで、好きなアーティストの新着ライブをすぐチェック。公式サイトや SNS のパトロールはもう終わり。Liverty Music が追う。あなたは行くだけ。」, at most 324 characters. It SHALL NOT state that installing is needed to receive notifications.

#### Scenario: Installing from the install card on an Android phone

- **WHEN** a signed-in fan on Chrome for Android taps the install card's Install button and the browser opens its install dialog
- **THEN** the dialog shows the three screenshots in the order Discovery, Timetable, Notifications
- **AND** the dialog shows the description 「ホーム画面からワンタップで、好きなアーティストの新着ライブをすぐチェック。…」

### Requirement: The install dialog's three screenshots

The manifest SHALL list exactly three screenshots, all for phones (`form_factor` `narrow`) and none for wide (desktop) screens, as PNG images of one size, 824 × 1830 px, in this order and with these labels:

1. Discovery: 気になるアーティストをタップしてフォロー。好きなアーティストがどんどん見つかる
2. Timetable: 好きなアーティストのライブがタイムテーブルに集合。HOME・NEAR・AWAY で遠征もひと目でわかる
3. Notifications: 新着ライブはすぐお知らせ。もうライブは見逃さない

#### Scenario: Every screenshot meets the browser's limits

- **WHEN** the web app manifest is served
- **THEN** each of its three screenshots is a 824 × 1830 px PNG whose declared size and type match the image served, with `form_factor` `narrow` and a non-empty label
- **AND** the manifest lists no other screenshot

### Requirement: What the install dialog's screenshots show

The Discovery screenshot SHALL show the field a first visit shows a fan in Japan at its width: the Artists ArtistUseCase.ListTop listed for Japan when it was taken, in its order, as many as the field holds (50 at 412 CSS px), leaving out Liverty Music Band, the test Artist of the production checks. The Timetable and Notifications screenshots SHALL show the welcome preview's artists and shows that existed for them when they were taken. No screenshot SHALL show any fan's own data.

#### Scenario: Screenshots carry no fan's data

- **WHEN** a person looks at any of the three screenshots
- **THEN** Discovery shows a full field of the artists Liverty Music listed for a fan in Japan at the time the screenshots were taken, without Liverty Music Band
- **AND** Timetable and Notifications show only the welcome preview's artists, and their shows are real shows of theirs at that time
- **AND** no name, email address, ticket or other data of a real fan appears

### Requirement: A guest's screen reads nothing that needs an account

A device that keeps no session SHALL call no operation that needs an account, on any screen it can open, including a screen opened by its address. Tickets SHALL show its invitation.

#### Scenario: A guest's screen reads nothing that needs an account

- **WHEN** a guest opens any screen by its address
- **THEN** no operation that needs an account is called

### Requirement: A signed-in fan's screen sends a guest away before it loads

A screen that is a signed-in fan's only SHALL send the guest away before it loads: the checkout and the lottery and resale entry screens of a concert to that concert's page, the resale entries and an order to Tickets, and the identity verification return to the Timetable.

#### Scenario: A guest opens a checkout address

- **WHEN** a guest opens the address of a concert's checkout
- **THEN** the concert's page is shown

### Requirement: A fan with a kept session is not a guest

A fan whose session is kept on the device SHALL NOT be treated as a guest, also while an expired token cannot be renewed, as on an offline start.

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

### Requirement: The app starts only with a complete configuration

The app SHALL start only when its configuration is complete and well formed: the environment, the addresses of the API and of the sign-in provider, the sign-in identifiers, the push key and the log level, with matching lists of preview artist IDs and names that may be empty. Otherwise the fan sees the page that says the app could not start.

#### Scenario: A required value is missing or not allowed

- **WHEN** a required value of the configuration is missing, empty or not one of the allowed values
- **THEN** the app does not start

#### Scenario: The preview artist lists differ in length

- **WHEN** the configuration lists a different number of preview artist IDs and names
- **THEN** the app does not start

### Requirement: An overlay does not move the screen

A snack, the error banner or a sheet SHALL appear over the screen and take no room in its layout: the page header, the navigation bar and the content stay where they were.

#### Scenario: A snack appears

- **WHEN** a snack appears over a screen
- **THEN** the page header and the navigation bar stay where they were

### Requirement: A confirmed action is felt

On a device that can vibrate, a confirmed action, such as following or unfollowing an artist, SHALL give a short pulse in addition to what the screen shows. A device that cannot vibrate, or blocks it, shows the same result without an error.

#### Scenario: A follow is confirmed by a pulse

- **WHEN** the fan follows an artist on a device that can vibrate
- **THEN** the device gives a short pulse

#### Scenario: A device that cannot vibrate

- **WHEN** the fan confirms an action on a device that cannot vibrate or blocks it
- **THEN** the action completes without an error

### Requirement: A screen shows the answer to its latest load

When Timetable or My Artists loads again while an earlier load still runs, it SHALL show the answer to the latest load, and a late answer to the earlier one changes nothing. The first frame of Timetable, Discovery and My Artists already shows what the address and the device hold, such as the view the address names and a guest's follows, before any answer arrives.

#### Scenario: An earlier load answers late

- **WHEN** Timetable or My Artists loads again and the earlier load answers or fails afterwards
- **THEN** the screen keeps waiting for the latest load and shows its answer

#### Scenario: The first frame shows what is already known

- **WHEN** Timetable, Discovery or My Artists starts loading
- **THEN** its first frame shows what the address and the device hold, before any answer arrives

### Requirement: The page header and navigation bar never move

The page header SHALL stay at the top of the screen and the navigation bar at its bottom; only the content between them scrolls. A pull or overscroll gesture, a screen change and a script move neither of them, and a pull does not reload the page.

#### Scenario: The document does not scroll

- **WHEN** any screen is open
- **THEN** the page as a whole has nothing to scroll

#### Scenario: A pull on the screen

- **WHEN** the fan pulls down or overscrolls in the installed app
- **THEN** the page does not move or reload, and the header and navigation bar stay in place

#### Scenario: A list is scrolled to its end

- **WHEN** the fan scrolls the concert list to its top or bottom
- **THEN** the scrolling does not carry on into the page around it

#### Scenario: A long list

- **WHEN** the concert list is longer than the screen
- **THEN** the list scrolls
- **AND** the navigation bar stays at the bottom of the screen

#### Scenario: A screen change in a browser tab

- **WHEN** the fan switches tabs in a browser whose address bar makes the area captured for the change taller than the visible screen
- **THEN** the header and the navigation bar stay at the same position in every frame

#### Scenario: A script scrolls the document

- **WHEN** a script scrolls the page during a screen change
- **THEN** the header and the navigation bar stay at the same position in every frame

### Requirement: Each address states the release it serves

The fan web app SHALL state, in Settings and in its analytics events, the release of the address it was loaded from. While the owner holds a release, the preview address SHALL state the held release and the production address SHALL go on stating the release fans use. When no release is held, both SHALL state the same release.

#### Scenario: Held release on the preview address

- **WHEN** fans use v1.218.0, the owner holds v1.219.0, and the fan web app is loaded from `https://preview.liverty-music.app`
- **THEN** the release it states is v1.219.0

#### Scenario: Production address while a release is held

- **WHEN** fans use v1.218.0, the owner holds v1.219.0, and the fan web app is loaded from `https://liverty-music.app`
- **THEN** the release it states is v1.218.0

### Requirement: A read the server could not take is sent again once

When a call of the fan app that only reads (a Get, List or Search call) fails with Unavailable, the app SHALL send it again once, after a random wait between 0.5 and 2 seconds, within the time limit of the call. When the second attempt fails too, the failure SHALL reach the fan through the normal error display. The random wait keeps many devices from sending again at the same moment, and the single attempt keeps an overloaded server from receiving more than twice its calls.

#### Scenario: The server was unavailable for a moment

- **WHEN** a read fails with Unavailable and its second attempt succeeds
- **THEN** the fan sees the result and no error

#### Scenario: The server stays unavailable

- **WHEN** both attempts of a read fail with Unavailable
- **THEN** the app sends it no third time and shows the error

#### Scenario: Many devices fail at once

- **WHEN** reads of 1,000 devices fail with Unavailable at the same moment
- **THEN** their second attempts are spread over the 1.5 seconds between the shortest and the longest wait

### Requirement: A call that changes something is not resent unasked

When a call that changes something fails with Unavailable or on a lost connection, the app, its service worker included, SHALL NOT send it again by itself, because the change may have taken effect. The failure SHALL reach the fan through the normal error display. Only a screen whose own spec asks for a retry sends such a call again, once. The guest data merge sends a follow it could not save again at a later start (`stories/merge-guest-data-on-signup`).

#### Scenario: Checkout confirmation fails

- **WHEN** `CheckoutService.Confirm` fails with Unavailable
- **THEN** the app sends it no second time and shows the error

#### Scenario: Hype level on My Artists

- **WHEN** a signed-in fan picks a hype level and saving fails with Unavailable
- **THEN** the app sends it once more, and not a third time

#### Scenario: Connection lost during a follow

- **WHEN** a signed-in fan follows an artist while the connection is lost, and the connection returns later
- **THEN** the app shows the error and sends the follow no more

### Requirement: Push ends with the session

When a session ends, the app SHALL end the browser's push subscription before it leaves the page, so the browser shows no further notification of that account. While the server still accepts the session, it SHALL also remove the subscription there; when that fails or is no longer possible, the browser's part SHALL be done all the same. The browser's notification permission SHALL stay.

#### Scenario: Sign-out

- **WHEN** a fan with notifications on signs out, and a followed artist announces a concert an hour later
- **THEN** the browser shows no notification

#### Scenario: Server unreachable at sign-out

- **WHEN** a fan signs out and the server cannot be reached
- **THEN** the sign-out goes on and the browser's push subscription has ended

#### Scenario: Session rejected at the start

- **WHEN** the app starts with a session the identity provider rejects
- **THEN** the browser's push subscription has ended

### Requirement: Push comes back with the next sign-in

When a fan's User is loaded, in a browser that still has the permission, the app SHALL subscribe the browser for that fan without asking, unless notifications were turned off on this browser as Settings states. For a guest it SHALL create no push subscription.

#### Scenario: Same fan signs in again

- **WHEN** a fan who had notifications on signs out and signs in again
- **THEN** notifications arrive again without a question

#### Scenario: Guest with the permission

- **WHEN** a guest starts the app in a browser with the permission
- **THEN** no push subscription is created
