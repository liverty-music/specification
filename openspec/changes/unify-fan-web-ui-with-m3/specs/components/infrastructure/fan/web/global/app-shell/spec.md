## MODIFIED Requirements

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

### Requirement: Synchronous prelude remains in loading()
The synchronous setup a menu-tab route performs before fetching — toggling `isLoading`, restoring filters from URL query params, hydrating persisted guest state, and computing which prompt card is shown — SHALL run inside `loading()` before the fetch routine is invoked, so this state is correct on the first render. The request `AbortController` is owned by the fetch routine (see "Re-entrant load"), not created separately in the `loading()` body, so there is a single owner and the routine never aborts a controller the `loading()` body just created.

#### Scenario: Prelude state is set before first paint
- **WHEN** `loading()` runs for a menu-tab route
- **THEN** `isLoading`, URL-derived filters, hydrated guest state, and the prompt card choice SHALL be assigned before the fetch routine is invoked
- **AND** the fetch routine's `AbortController` SHALL be created synchronously at the head of the routine (before its first await), so it exists before first paint
- **AND** the first render SHALL reflect that prelude state

#### Scenario: Re-entrant load aborts the prior request first
- **WHEN** a route's fetch routine runs while a previous request for that route is still in flight
- **THEN** the routine SHALL abort the previous `AbortController` and create a new one, then run the fetch with the new controller's signal (mirroring the existing `loadData()` pattern)
- **AND** a stale late response SHALL NOT overwrite state from the newer request

## ADDED Requirements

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

The manifest `description` SHALL read 「ホーム画面からワンタップで、推しの新着ライブをすぐチェック。公式サイトや SNS のパトロールはもう終わり。Liverty Music が追う。あなたは行くだけ。」, at most 324 characters, and SHALL NOT state that installing is needed to receive notifications.

The manifest SHALL list exactly three screenshots, all for phones (`form_factor` `narrow`), as PNG images of one size, 824 × 1830 px, in this order and with these labels:

| # | screen | label |
|---|---|---|
| 1 | Discovery | 気になるアーティストをタップしてフォロー。推しがどんどん見つかる |
| 2 | Timetable | 推しのライブがタイムテーブルに集合。HOME・NEAR・AWAY で遠征もひと目でわかる |
| 3 | Notifications | 新着ライブはすぐお知らせ。もうライブは見逃さない |

The Discovery screenshot SHALL show the field a first visit shows a fan in Japan at the screenshot's width: the Artists ArtistUseCase.ListTop listed for Japan when the screenshots were taken, in its order, as many as the field holds (50 at 412 CSS px), leaving out Liverty Music Band, the test Artist of the production checks. The Timetable and Notifications screenshots SHALL show the welcome preview's artists and shows that existed for them when the screenshots were taken. No screenshot SHALL show any fan's own data. No screenshot for wide (desktop) screens SHALL be listed.

#### Scenario: Installing from the install card on an Android phone

- **WHEN** a signed-in fan on Chrome for Android taps the install card's Install button and the browser opens its install dialog
- **THEN** the dialog shows the three screenshots in the order Discovery, Timetable, Notifications
- **AND** the dialog shows the description 「ホーム画面からワンタップで、推しの新着ライブをすぐチェック。…」

#### Scenario: Every screenshot meets the browser's limits

- **WHEN** the web app manifest is served
- **THEN** each of its three screenshots is a 824 × 1830 px PNG whose declared size and type match the image served, with `form_factor` `narrow` and a non-empty label
- **AND** the manifest lists no other screenshot

#### Scenario: Screenshots carry no fan's data

- **WHEN** a person looks at any of the three screenshots
- **THEN** Discovery shows a full field of the artists Liverty Music listed for a fan in Japan at the time the screenshots were taken, without Liverty Music Band
- **AND** Timetable and Notifications show only the welcome preview's artists, and their shows are real shows of theirs at that time
- **AND** no name, email address, ticket or other data of a real fan appears

## REMOVED Requirements

### Requirement: Route content ends above a bottom banner
**Reason**: No banner is fixed above the navigation bar any more; the prompt card scrolls with the list.
**Migration**: The route area ends above a docked control instead ("Route content ends above a docked control").

### Requirement: Install dialog shows what the app offers
**Reason**: Rewritten under a new name, because scenarios that named the removed bottom banners are dropped or renamed.
**Migration**: See "The install dialog shows what the app offers" in this spec.
