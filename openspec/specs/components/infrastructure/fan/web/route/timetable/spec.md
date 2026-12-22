# Timetable

## Purpose

Presents a fan's personalized view of upcoming concerts for followed artists, with filtering by artist, date, and ticket-journey status synchronized to the URL, concert detail views, and cached data loading with stale-data handling. Concerts of artists the fan does not follow are browsed in the Concerts view on Discovery.

## Requirements

### Requirement: Stale-data warning uses overlay pattern
The timetable stale-data warning SHALL render as a fixed-position overlay, consistent with the application's notification pattern (`toast-notification`, `error-banner`).

#### Scenario: Stale banner appears as fixed overlay
- **WHEN** the timetable data reload fails and previous data exists (`isStale === true`)
- **THEN** the stale-data warning SHALL render as a `position: fixed` element at the top of the viewport
- **AND** the warning SHALL NOT occupy a grid row in the timetable layout
- **AND** the warning SHALL appear above page content but below top-layer elements (dialogs, popovers)

#### Scenario: Stale banner does not affect scroll behavior
- **WHEN** the stale-data warning is visible
- **THEN** the `timetable-grid` scroll area SHALL occupy the full `main` grid area
- **AND** scrolling the concert list SHALL NOT move the stale-data warning

---

### Requirement: Localized Concert Detail Sheet Copy

The frontend SHALL render all user-facing text in the concert sheet via i18n keys under a dedicated `concertSheet.*` namespace, with parallel JA and EN translations in `frontend/src/locales/<locale>/translation.json`. No literal English (or any other language) text SHALL be embedded directly in the `concert-sheet.html` template.

#### Scenario: Static labels are i18n-keyed

- **WHEN** the concert sheet renders any static label (date/time row prefix, action button text, ticket section heading, notification button)
- **THEN** the label SHALL be sourced from an `concertSheet.*` i18n key
- **AND** the JA and EN translation files SHALL both contain a value for that key
- **AND** the displayed string SHALL match the locale resolved by `@aurelia/i18n`

#### Scenario: Required i18n keys

- **WHEN** the concert sheet is implemented
- **THEN** the following `concertSheet.*` keys SHALL be defined in both JA and EN translation files:
  - `concertSheet.ariaLabel` — the sheet's `aria-label`
  - `concertSheet.openStart` — the open/start time line with `{{open}}` and `{{start}}` interpolation placeholders. When the open time is unknown, the `{{open}}` slot SHALL be filled with the em-dash character `—` (U+2014) supplied directly by the component (locale-invariant; not routed through an i18n key).
  - `concertSheet.openInGoogleMaps` — the Google Maps link label
  - `concertSheet.ticketSection` — the ticket section heading (「チケット」)
  - `concertSheet.notify.start`, `concertSheet.notify.next`, `concertSheet.notify.active` — the three labels of the ticket sale notification button
  - `concertSheet.pushLine.*` — the push line of each status, in its push-on and push-off forms, and the guest's line
  - `concertSheet.outOfRange.*` — the out-of-range notice, its buttons and its line after widening
  - `concertSheet.viewOfficialInfo` — the official site button label (「公式サイトでチケットを見る」)
  - `concertSheet.addToCalendar` — the add-to-calendar link label

#### Scenario: Journey status enum values are i18n-keyed

- **WHEN** the concert sheet renders a `TicketJourneyStatus` value as a button label or as the currently-displayed status
- **THEN** the surface form SHALL be sourced from a sub-namespace `concertSheet.journeyStatus.<value>` rather than the raw enum string
- **AND** the JA and EN translation files SHALL both contain values for every supported `TicketJourneyStatus` value (currently `tracking`, `applied`, `lost`, `unpaid`, `paid`)
- **AND** the raw enum string SHALL NOT appear in the rendered UI

#### Scenario: Adding a new TicketJourneyStatus value

- **WHEN** a new value is added to the `TicketJourneyStatus` type
- **THEN** the change SHALL add a corresponding `concertSheet.journeyStatus.<newValue>` entry to both the JA and EN translation files
- **AND** the absence of either locale value SHALL be a defect

### Requirement: Deep-link auto-open of a concert sheet

When the timetable loads at `/timetable?concert=:id` (for example, from a tapped push notification), it SHALL automatically open the detail sheet for concert `:id` once the authoritative concert list has resolved, and SHALL derive the timetable's artist filter from that concert. The `concert` query parameter is the same one the detail sheet writes on manual open, so a deep-link and a manual card tap converge on the same URL and the same state.

The auto-open SHALL resolve the concert against the authoritative `listByFollower` fetch that the timetable already performs — NOT against a cache first-paint, and without any additional get-by-id RPC, timer, or optimistic pre-open. When the concert is absent from the resolved list (for example, the recipient unfollowed the artist after the notification was sent, or the concert carries an invalid date / unresolved performer), the timetable SHALL degrade gracefully: apply the artist filter if derivable and leave the sheet closed, never surfacing an error.

#### Scenario: Deep-link opens the concert after the authoritative fetch resolves

- **WHEN** the timetable loads at `/timetable?concert=<concertId>` and the `listByFollower` fetch resolves with a concert whose id is `<concertId>`
- **THEN** the system SHALL open that concert's detail sheet
- **AND** the sheet SHALL NOT be opened from a stale cache first-paint before the authoritative fetch resolves

#### Scenario: Deep-link derives the artist filter from the opened concert

- **WHEN** a concert sheet is auto-opened from a `/timetable?concert=:id` deep-link
- **THEN** the timetable's `filteredArtistIds` SHALL be set to `[concert.artistId]` so only that artist's concerts remain behind the sheet

#### Scenario: Closing the deep-linked sheet does not reload the timetable

- **WHEN** the fan closes a detail sheet that was auto-opened from a `/timetable?concert=:id` deep-link
- **THEN** the URL SHALL revert via `history.replaceState` without triggering router navigation
- **AND** the timetable already mounted behind the sheet SHALL be revealed without a re-fetch

#### Scenario: Target concert absent degrades to filter-only

- **WHEN** the timetable loads at `/timetable?concert=<concertId>` but the resolved `listByFollower` result contains no concert with id `<concertId>`
- **THEN** the system SHALL NOT open a detail sheet
- **AND** SHALL NOT surface an error
- **AND** SHALL apply the artist filter only when the artist is still derivable

### Requirement: URL-driven artist filter
The timetable SHALL accept an `artists` query parameter containing one or more artist IDs (comma-separated UUIDs). When present, only concerts belonging to the listed artists SHALL be displayed. When absent or empty, all followed-artist concerts SHALL be displayed as normal.

#### Scenario: Single artist filter from URL
- **WHEN** the user navigates to `/timetable?artists=<artistId>`
- **THEN** only concerts whose `artistId` matches `<artistId>` SHALL be shown in the concert highway

#### Scenario: Multiple artist filter from URL
- **WHEN** the user navigates to `/timetable?artists=<id1>,<id2>`
- **THEN** only concerts whose `artistId` is in `{id1, id2}` SHALL be shown in the concert highway

#### Scenario: No filter — unfiltered view preserved
- **WHEN** the user navigates to `/timetable` (no `artists` param)
- **THEN** all followed-artist concerts SHALL be displayed unchanged

#### Scenario: Unknown artist ID in filter
- **WHEN** an `artists` value contains an ID that does not match any followed artist
- **THEN** that ID SHALL be silently ignored; concerts for remaining valid IDs SHALL still be shown

#### Scenario: Filter yields empty result
- **WHEN** the filtered artist set has no upcoming concerts
- **THEN** the empty-state placeholder SHALL be displayed (same as the no-concerts state)

### Requirement: Filter state synchronised with URL
When the user changes the active filter via the UI, the timetable URL SHALL be updated to reflect the new filter state without triggering a full page reload.

#### Scenario: User adds an artist to the filter
- **WHEN** the user selects an artist in the filter bottom sheet and confirms
- **THEN** the browser URL SHALL update to `/timetable?artists=<selectedIds>` via `history.replaceState`
- **THEN** the concert highway SHALL immediately display only matching concerts

#### Scenario: Page reload preserves filter
- **WHEN** the user reloads the page while a filter is active
- **THEN** the `artists` query param SHALL be re-parsed from the URL
- **THEN** the same filtered view SHALL be restored

### Requirement: Push notification deep-link to filtered timetable

Tapping a new-concert push notification SHALL open the deep-linked concert's detail sheet on the timetable, with the timetable filtered to that concert's artist. The notification carries a `/timetable?concert=<concertId>` URL (see the `concert-detail` deep-link auto-open requirement). The artist filter SHALL be **derived from the opened concert** (`filteredArtistIds = [concert.artistId]`), not carried as a `?artists=` query parameter in the notification URL.

#### Scenario: Notification tap opens the concert filtered to its artist

- **WHEN** a push notification with `data.url = "/timetable?concert=<concertId>"` is tapped
- **THEN** the browser SHALL navigate to `/timetable?concert=<concertId>`
- **AND** the timetable SHALL derive the artist filter from the opened concert so only that artist's concerts remain behind the sheet

#### Scenario: Deep-link auto-open suppressed during onboarding

- **WHEN** the user is in the onboarding flow (`isOnboarding` is true)
- **THEN** the deep-link SHALL NOT auto-open a detail sheet and SHALL NOT derive an artist filter
- **AND** the manual filter trigger button SHALL remain hidden (via `if.bind="!isOnboarding"`) and any `artists` query param SHALL be ignored until onboarding is complete

### Requirement: Filter availability for guest users

The filter SHALL be available to unauthenticated (guest) users, who can follow
artists locally, via the action menu's filter item and the artist facet in
the sheet. The filter SHALL NOT be gated by authentication; only the onboarding flow
suppresses it (the filter item is not contributed to the launcher during onboarding).

#### Scenario: Guest sees the filter trigger and artist facet

- **WHEN** an unauthenticated (guest) user who has followed at least one artist views the timetable outside of onboarding
- **THEN** the action menu SHALL include the filter item
- **AND** activating it SHALL present the artist facet with that guest's followed artists

#### Scenario: Filter still suppressed during onboarding

- **WHEN** the user (guest or authenticated) is in the onboarding flow
- **THEN** the filter item SHALL NOT be contributed to the launcher

### Requirement: ListFollowed results are cached in memory for the session
The app SHALL cache the result of `ConcertService.ListFollowed` in memory for the duration of the session, using the shared caching mechanism used by other stores rather than bespoke per-store logic. The cache SHALL use a `staleTime` of 24 hours. While the cached value is within `staleTime`, the timetable SHALL be served the cached value without issuing an RPC, including when the fan navigates back to Timetable from another screen. The cached value SHALL be refreshed only by these triggers: the cached value passing `staleTime`, the installed PWA returning to the foreground, and the invalidation on follow described in "Concert cache is invalidated on follow". Because the cache lives in memory, restarting the app SHALL discard it, so the first Timetable load after a restart calls `ConcertService.ListFollowed`.

#### Scenario: Cache hit on Timetable re-entry
- **WHEN** the user navigates to Timetable a second time within 24 hours without having followed or unfollowed any artists
- **THEN** the cached `ConcertService.ListFollowed` result SHALL be returned immediately without blocking on an RPC
- **AND** `ConcertService.ListFollowed` SHALL NOT be called

#### Scenario: Cache miss on first load
- **WHEN** the timetable needs the followed artists' concerts and no cached value exists
- **THEN** `ConcertService.ListFollowed` SHALL be called and the result SHALL be stored in the cache with the current timestamp

#### Scenario: Cache expiry after 24 hours
- **WHEN** the timetable needs the followed artists' concerts more than 24 hours after the cache was last populated
- **THEN** the cached value SHALL be served immediately and `ConcertService.ListFollowed` SHALL be called in the background to refresh the cache

#### Scenario: Revalidation on PWA resume
- **WHEN** the installed PWA returns to the foreground on the Timetable after being backgrounded
- **THEN** the app SHALL revalidate the `ConcertService.ListFollowed` result in the background, even when the cached value is within 24 hours
- **AND** the refreshed value SHALL replace the cached value in place without a full document reload

### Requirement: Concert cache is invalidated on follow
A successful `FollowService.Follow`, `FollowService.Unfollow` or `FollowService.SetHype` SHALL invalidate the cached `ConcertService.ListFollowed` result, so the next timetable load fetches fresh concert data. The invalidation SHALL NOT occur when the mutation RPC fails.

#### Scenario: Cache invalidated after follow
- **WHEN** the user successfully follows or unfollows an artist, or changes an artist's hype
- **THEN** the cached `ConcertService.ListFollowed` result SHALL be invalidated
- **AND** the next timetable load SHALL call `ConcertService.ListFollowed`

#### Scenario: Cache not invalidated on follow RPC failure
- **WHEN** the `FollowService.Follow`, `Unfollow` or `SetHype` call fails with an error
- **THEN** the cached `ConcertService.ListFollowed` result SHALL remain valid

### Requirement: FollowService.List provides hype data on every timetable load
Every timetable load SHALL call `FollowService.List` to retrieve per-artist hype levels, which are not stored in the in-memory list of followed artists.

#### Scenario: Follow state already in memory
- **WHEN** the timetable loads and the in-memory list of followed artists already has entries
- **THEN** `FollowService.List` SHALL still be called to retrieve current hype levels

#### Scenario: Follow state not yet loaded
- **WHEN** the timetable loads and the in-memory list of followed artists is empty
- **THEN** `FollowService.List` SHALL be called to populate the state and retrieve hype levels

### Requirement: Default today-onward timetable

The timetable "My Timetable" SHALL, by default, display only concerts on or after the current date at each concert's venue. For the default view the timetable SHALL call `ConcertService.ListFollowed` without the `from` argument, so the server applies each venue's own "today"; it SHALL NOT send the device's local date.

#### Scenario: Fresh load defaults to today onward

- **WHEN** the user opens `/timetable` with no date query parameter
- **THEN** the timetable SHALL request `ConcertService.ListFollowed` without `from`
- **AND** only concerts on or after today at their venue SHALL be displayed
- **AND** past concerts of followed artists SHALL NOT be displayed

#### Scenario: Concert abroad still today at its venue

- **WHEN** the user in Japan opens `/timetable` at 08:00 on 15 March, and a followed artist plays in London on 14 March, where it is still 14 March
- **THEN** that concert SHALL be displayed

#### Scenario: Empty upcoming timetable

- **WHEN** the default (today-onward) timetable contains no upcoming concerts for the user's followed artists
- **THEN** the empty-state placeholder SHALL be displayed
- **AND** the "過去のコンサートも表示" affordance SHALL remain available so the user can look back

### Requirement: URL-driven date filter

The timetable SHALL accept a date query parameter (e.g. `from`) containing a single calendar date. When present, the timetable SHALL display concerts on or after that date, including past concerts when the date precedes today. When absent, the timetable SHALL behave as the default today-onward view.

#### Scenario: Past date from URL

- **WHEN** the user navigates to `/timetable?from=<pastDate>`
- **THEN** the timetable SHALL request `ConcertService.ListFollowed` with `from = <pastDate>`
- **AND** concerts on or after `<pastDate>` (including past ones) SHALL be displayed

#### Scenario: Invalid or malformed date value

- **WHEN** the date query parameter is missing, empty, or not a valid calendar date
- **THEN** it SHALL be ignored and the default today-onward view SHALL be shown

#### Scenario: Future date from URL

- **WHEN** the date query parameter is a date after today
- **THEN** the timetable SHALL display only concerts on or after that future date

### Requirement: Date facet in the filter bottom sheet

The filter bottom sheet SHALL include a date facet presented as a collapsed affordance labelled "過去のコンサートも表示". Expanding it SHALL reveal a single date field labelled "この日付以降を表示" for choosing the earliest date to display. The facet SHALL coexist with the existing artist and journey facets in the same sheet and be committed by the same confirm action.

#### Scenario: Expanding the date facet

- **WHEN** the user taps "過去のコンサートも表示" in the filter bottom sheet
- **THEN** a single date field ("この日付以降を表示") SHALL be revealed
- **AND** the field SHALL default to the currently active `from` date (today when the default view is active)

#### Scenario: Choosing a past date and confirming

- **WHEN** the user picks a date earlier than today in the date field and taps confirm
- **THEN** the bottom sheet SHALL close
- **AND** the timetable URL SHALL update to carry the chosen date without a full page reload
- **AND** the timetable SHALL re-fetch via `ConcertService.ListFollowed` with `from` set to the chosen date and display the past-inclusive result

#### Scenario: Collapsing back to today onward

- **WHEN** a past date is active and the user clears the date facet (returns it to the default) and confirms
- **THEN** the date query parameter SHALL be removed from the URL
- **AND** the timetable SHALL revert to the default today-onward view

#### Scenario: Date facet combines with artist and journey facets

- **WHEN** a past `from` date is active together with an artist and/or journey filter
- **THEN** the timetable SHALL first load all followed-artist concerts on or after `from`, then narrow that set by the active artist and journey facets
- **AND** the per-artist and journey chip counts SHALL be computed over the loaded (past-inclusive) set

### Requirement: Date filter state persistence

The active date filter SHALL survive a page reload and be shareable via the URL, consistent with the existing artist and journey filters.

#### Scenario: Reload preserves the date filter

- **WHEN** the user reloads the page while a past `from` date is active
- **THEN** the date query parameter SHALL be re-parsed from the URL
- **AND** the same past-inclusive timetable SHALL be restored

### Requirement: URL-driven journey filter
The timetable SHALL accept a `journey` query parameter containing one or more ticket-journey status values (comma-separated, from `tracking`, `applied`, `unpaid`, `paid`, `lost`). When present, only concerts whose `journeyStatus` is in the listed set SHALL be displayed. When absent or empty, concerts SHALL NOT be constrained by journey status.

#### Scenario: Single status filter from URL
- **WHEN** the user navigates to `/timetable?journey=unpaid`
- **THEN** only concerts whose `journeyStatus` is `unpaid` SHALL be shown in the concert highway

#### Scenario: Multiple status filter from URL
- **WHEN** the user navigates to `/timetable?journey=applied,unpaid`
- **THEN** only concerts whose `journeyStatus` is in `{applied, unpaid}` SHALL be shown

#### Scenario: No journey filter — unconstrained by status
- **WHEN** the user navigates to `/timetable` with no `journey` param
- **THEN** concerts SHALL NOT be filtered by journey status (concerts with no status set SHALL still be shown)

#### Scenario: Concerts without a journey status are excluded when filtering
- **WHEN** a `journey` filter is active
- **AND** the user is authenticated
- **AND** a concert has no `journeyStatus` set
- **THEN** that concert SHALL NOT be shown

#### Scenario: Unknown status value in filter
- **WHEN** a `journey` value contains a token that is not a valid status
- **THEN** that token SHALL be silently ignored; concerts for remaining valid statuses SHALL still be shown

#### Scenario: Filter yields empty result
- **WHEN** the journey filter (combined with any artist filter) has no matching upcoming concerts
- **THEN** the empty-state placeholder SHALL be displayed (same as the no-concerts state)

### Requirement: Journey filter combines with artist filter
When both the artist filter and the journey filter are active, a concert SHALL be shown only if it satisfies BOTH facets. Selections within a single facet SHALL combine as OR; the two facets SHALL combine as AND.

#### Scenario: Both facets active
- **WHEN** the artist filter is `{A, B}` and the journey filter is `{applied, unpaid}`
- **THEN** a concert SHALL be shown only if its `artistId` is in `{A, B}` AND its `journeyStatus` is in `{applied, unpaid}`

#### Scenario: Only journey facet active
- **WHEN** the artist filter is empty and the journey filter is `{paid}`
- **THEN** all followed-artist concerts whose `journeyStatus` is `paid` SHALL be shown regardless of artist

#### Scenario: Only artist facet active
- **WHEN** the journey filter is empty and the artist filter is `{A}`
- **THEN** all of artist A's concerts SHALL be shown regardless of journey status

### Requirement: Journey filter state synchronised with URL
When the user changes the journey filter via the UI, the timetable URL SHALL be updated to reflect the new state without a full page reload, and the artist and journey parameters SHALL be written together in a single URL update.

#### Scenario: User changes the journey filter
- **WHEN** the user selects journey statuses in the filter sheet and confirms
- **THEN** the browser URL SHALL update to include `journey=<selectedStatuses>` via `history.replaceState`
- **AND** the concert highway SHALL immediately display only matching concerts

#### Scenario: A single URL update writes both facets
- **WHEN** a confirm commits changes to both the artist and journey selections
- **THEN** the URL SHALL be updated exactly once with both `artists` and `journey` parameters reflecting the final state

#### Scenario: Page reload preserves the journey filter
- **WHEN** the user reloads the page while a journey filter is active
- **THEN** the `journey` query param SHALL be re-parsed from the URL and the same filtered view SHALL be restored

### Requirement: Timetable service groups concerts by date
The `TimetableService.loadTimetableEvents` method SHALL fetch followed artists, retrieve concerts for each artist in parallel, convert them to `LiveEvent` objects, and group them by date.

#### Scenario: Multiple artists with concerts
- **WHEN** the user follows 2 artists and each has concerts on different dates
- **THEN** the returned `DateGroup[]` SHALL contain entries sorted by date, each containing the corresponding `LiveEvent` objects

#### Scenario: No followed artists
- **WHEN** the user follows no artists
- **THEN** `loadTimetableEvents` SHALL return an empty `DateGroup[]`

#### Scenario: RPC call failure for one artist
- **WHEN** concert fetching fails for one artist but succeeds for another
- **THEN** the service SHALL return events from the successful artist (using `Promise.allSettled` resilience)

### Requirement: Timetable route manages stale data on reload failure
The `Timetable` route SHALL preserve existing data and mark it as stale when a data reload fails.

#### Scenario: Successful data load
- **WHEN** `loadData` succeeds
- **THEN** `groupedEvents` SHALL contain the returned date groups and `isStale` SHALL be `false`

#### Scenario: Reload failure preserves old data
- **WHEN** `loadData` fails after a previous successful load
- **THEN** `groupedEvents` SHALL retain the previous data and `isStale` SHALL be `true`

#### Scenario: AbortError is ignored
- **WHEN** `loadData` throws an AbortError (navigation-triggered)
- **THEN** the error SHALL NOT be set on the component

#### Scenario: Retry clears error and reloads
- **WHEN** `retry` is called
- **THEN** the error state SHALL be cleared and `loadData` SHALL be invoked again

### Requirement: Layout-preserving skeleton loading

While first-load content is pending, screens SHALL display a skeleton placeholder that preserves the final
layout, replacing bare "loading" text or a centered spinner for content regions. The skeleton SHALL be
removed when content resolves, and SHALL not introduce layout shift when replaced by real content.

#### Scenario: Content region shows a skeleton while loading

- **WHEN** a screen (e.g. the timetable) is loading its primary content
- **THEN** it renders a skeleton matching the content's layout instead of a text-only loading state

#### Scenario: No layout shift on resolve

- **WHEN** the content finishes loading and replaces the skeleton
- **THEN** the surrounding layout does not jump (no cumulative layout shift attributable to the swap)

#### Scenario: Skeleton animation respects reduced motion

- **WHEN** `prefers-reduced-motion: reduce` is set
- **THEN** the skeleton shows a static placeholder without a shimmer animation

### Requirement: Journey-Status Presentation

The frontend SHALL define a single canonical mapping from each ticket-journey
status to its display label, icon, and semantic hue token; every component
that renders a journey status SHALL derive its label, icon, and hue from this
map rather than defining them inline. The map SHALL include an entry for each
of `tracking`, `applied`, `unpaid`, `paid`, and `lost`, each providing a label
(via the existing `concertSheet.journeyStatus.*` i18n key), an icon, and a hue
token: icons SHALL be `tracking` 🔔, `applied` 📝, `unpaid` 💰, `paid` 🎟️,
`lost` 💔 (🔔 because Tracking is the fan's request for ticket sale
notifications, and 👀 already marks the Watch hype level, which pushes nothing); hues SHALL be the shared journey-hue token for that status —
process (`tracking`, `applied`) neutral, `unpaid` amber, `paid` green, `lost`
red. The icon is the primary, always-present cue and SHALL be sufficient to
distinguish the status on its own; the text label and the hue MAY both be
omitted on compact surfaces (such as the concert-card badge) where the icon
alone carries the status. Where a text label is shown, it SHALL be sourced
from the canonical `concertSheet.journeyStatus.*` i18n key. A journey status
rendered as an emoji without a visible text label SHALL carry a role that
permits an accessible name (e.g. `role="img"`) together with the canonical
label as that name (e.g. via `aria-label`); the canonical label SHALL NOT be
exposed via `aria-label` on a bare element with an implicit `generic` role,
since user agents do not reliably announce a name on such elements. A given
journey status SHALL render with a consistent identity wherever it appears —
the timetable filter chips, the concert-card journey badge, and the
status row of the concert sheet: the icon SHALL be the same across all
surfaces, and the hue and visible text label SHALL appear on the filter chips
and the status row (both MAY be omitted on the concert-card badge, which
renders the icon alone). Tracking has no button in that row: its control on
the sheet is the ticket sale notification button, which shows the canonical
icon 🔔 with its own labels (`concertSheet.notify.*`) and the section's button
style instead of the canonical label and hue.

#### Scenario: Single source of truth
- **WHEN** a journey status needs a label, icon, or hue in any component
- **THEN** the value SHALL be read from the canonical map
- **AND** no component SHALL inline its own per-status label, icon, or hue

#### Scenario: Map covers every status
- **WHEN** the canonical map is defined
- **THEN** it SHALL include an entry for each of `tracking`, `applied`, `unpaid`, `paid`, and `lost`
- **AND** each entry SHALL provide a label (via the existing `concertSheet.journeyStatus.*` i18n key), an icon, and a hue token

#### Scenario: Icon per status
- **WHEN** a journey status is rendered
- **THEN** its icon SHALL be: `tracking` 🔔, `applied` 📝, `unpaid` 💰, `paid` 🎟️, `lost` 💔

#### Scenario: Hue per status
- **WHEN** a journey status is rendered with a colour treatment (filter chip or detail-control node)
- **THEN** its hue SHALL be the shared journey-hue token for that status: process (`tracking`, `applied`) neutral, `unpaid` amber, `paid` green, `lost` red

#### Scenario: Meaning survives without colour
- **WHEN** any journey status is rendered
- **THEN** it SHALL present its icon, so the status is distinguishable without relying on colour alone
- **AND** where a text label is shown, the label SHALL be sourced from the canonical `concertSheet.journeyStatus.*` i18n key

#### Scenario: Icon-only rendering retains an accessible name
- **WHEN** a journey status is rendered as an emoji without a visible text label
- **THEN** the rendering element SHALL carry a role that permits an accessible name (e.g. `role="img"`) together with the canonical label as that name (e.g. via `aria-label`), so assistive technology announces the status
- **AND** the canonical label SHALL NOT be exposed via `aria-label` on a bare element with an implicit `generic` role (a naming-prohibited role), since user agents do not reliably announce a name on such elements

#### Scenario: Same status looks the same everywhere
- **WHEN** the same journey status other than Tracking appears as a filter chip, a card badge, and a button of the detail sheet's status row
- **THEN** all three SHALL show the same icon sourced from the canonical map
- **AND** the filter chip and the status-row button SHALL show the same text label and hue sourced from the canonical map
- **AND** the card badge MAY show the icon alone, without the text label or hue background
- **AND** for Tracking, the filter chip and the card badge SHALL show 🔔 from the canonical map, and the detail sheet's notification button SHALL show 🔔 with its `concertSheet.notify.*` label

### Requirement: Data-ready side effects gate on observed data arrival
Side effects that must only run once a route's data is genuinely present (e.g. the Timetable post-signup/guest celebration and the onboarding-completion latch) SHALL be triggered by observing the arrival of that data, NOT by relying on the router having awaited the fetch before the view attaches. Every arrival of the timetable SHALL count as an arrival, including one served from concert data already fetched earlier in the same session.

#### Scenario: Celebration fires only once the timetable is real
- **WHEN** the Timetable loads data non-blocking and the data arrives after the view has attached
- **THEN** the celebration decision SHALL be evaluated when the loaded data is observed to be present
- **AND** the celebration SHALL NOT be presented over a still-loading (spinner) timetable

#### Scenario: Completion latch waits for engagement data
- **WHEN** the onboarding-completion latch condition depends on loaded follow/engagement data
- **THEN** the latch SHALL be evaluated upon observed arrival of that data
- **AND** it SHALL NOT short-circuit on not-yet-loaded state when the route attaches

#### Scenario: Home area chosen on arrival, timetable served from session data
- **WHEN** a guest in onboarding who follows at least one artist arrives at the Timetable without a home area
- **AND** the guest chooses a home area in the home-area prompt
- **AND** the timetable then appears from concert data already fetched earlier in the same session
- **THEN** the celebration decision SHALL be evaluated exactly once
- **AND** the onboarding-completion latch SHALL be evaluated exactly once

### Requirement: Timetable uses semantic HTML structure
The timetable route SHALL use semantic HTML elements instead of generic `<div>` elements for its concert timeline layout.

#### Scenario: Date groups rendered as ordered list
- **WHEN** the timetable displays concert date groups
- **THEN** date groups SHALL be rendered as `<ol>` with `<li>` elements
- **AND** date labels SHALL use `<time>` elements

#### Scenario: Stage lanes rendered as list items
- **WHEN** a date group renders its 3-lane concert grid
- **THEN** the lane grid SHALL be an `<ol>` element with 3 `<li>` children (home, near, away)

#### Scenario: Empty lanes display placeholder via CSS
- **WHEN** a lane contains no concert events
- **THEN** the lane SHALL display a dash placeholder using CSS `:empty` pseudo-element (or `[data-empty]` attribute fallback)
- **AND** no conditional template markup SHALL be used for the empty state

### Requirement: Concert cards show the fan's journey status

Each discovered concert's card on the Timetable SHALL show a badge with the fan's ticket journey status for that concert, and no badge when the fan has none. Each first-party concert's card SHALL instead show a purchased badge when the signed-in fan holds at least one Issued Ticket for it, and no badge otherwise; the fan's journey status is not shown on a first-party card. A guest sees no badges, as the story stories/track-ticket-journey states. When the fan's journey statuses or tickets cannot be loaded, the Timetable SHALL still show the concerts, without the badges that depend on them and without an error message.

#### Scenario: Tracked concert

- **WHEN** a signed-in fan's journey for a discovered concert is Applied
- **THEN** that concert's card shows the Applied badge

#### Scenario: Concert without a journey

- **WHEN** the fan has no journey for a discovered concert
- **THEN** that concert's card shows no badge

#### Scenario: Statuses cannot be loaded

- **WHEN** the concerts load but the fan's journey statuses fail to load
- **THEN** the concerts are shown without badges and no error is shown

#### Scenario: Purchased first-party concert

- **WHEN** a signed-in fan holds 2 Issued Tickets for a first-party concert
- **THEN** that concert's card shows the purchased badge and no journey badge

#### Scenario: First-party concert not purchased

- **WHEN** a signed-in fan has set a journey status for a first-party concert but holds no Issued Ticket for it
- **THEN** that concert's card shows no badge

### Requirement: Concerts the fan's hype level matches are highlighted

A concert card SHALL be highlighted when the fan's hype level for its artist matches the concert, by the lane the concert is in: Home matches the home lane, Nearby the home and nearby lanes, Away every lane, Watch none. Other cards SHALL be shown without the highlight. The hype level does not change which concerts are shown or their order.

#### Scenario: Nearby artist with a distant concert

- **WHEN** the fan follows an artist at Nearby and the artist has one concert in the nearby lane and one in the away lane
- **THEN** the nearby concert's card is highlighted and the away concert's card is not

#### Scenario: Watch artist

- **WHEN** the fan follows an artist at Watch
- **THEN** the artist's concerts are shown and none is highlighted

### Requirement: Timetable rendering cost is bounded and must not dominate the main thread

Displaying the timetable — on first navigation and on tab-switch
re-entry — SHALL cost main-thread time bounded by the dates in view, not by the
number of loaded dates. This covers both building the timetable (creating and
binding the date groups and cards) and the browser's style, layout and paint
work for it. Rendering cost is dominated by main-thread work, not by network or
backend latency, so this contract constrains main-thread rendering only; the
backend/RPC path is out of scope.

Measurements are taken on the reference profile — a mid-tier mobile device (e.g.
Pixel 8) or a desktop emulating it with 4× CPU throttling — against a recorded
pre-change baseline, on an account whose timetable holds at least 200 dates.

#### Scenario: Tab-switch re-entry does not freeze on rendering

- **WHEN** an authenticated fan with a populated timetable taps the timetable
  navigation tab from another tab
- **THEN** the tap's Interaction to Next Paint (INP), measured on the reference
  profile, SHALL be at most 200 ms
- **AND** the timetable content SHALL appear in that same next paint, with no
  skeleton shown in between

#### Scenario: First timetable load render cost is reduced

- **WHEN** an authenticated fan with a populated timetable loads the timetable
- **THEN** the main-thread time to render the timetable once its data arrives,
  measured on the reference profile, SHALL be at most 200 ms

#### Scenario: Off-screen timetable content is not styled or laid out eagerly

- **WHEN** the timetable holds more dates than fit in the viewport
- **THEN** dates outside the rendered window SHALL contribute no building,
  style, layout or paint work to the entry or re-entry interaction

#### Scenario: Viewport-scoping off-screen content does not regress sticky headers or shift layout

- **WHEN** a fan scrolls across multiple date groups, including groups added to
  the window while scrolling
- **THEN** the date separator's sticky behavior is intentional and consistent
  across groups (either it persists at the top or it hands off at each group
  boundary — not a mix), and no cumulative layout shift is introduced (CLS stays 0)
  as groups are added

### Requirement: Highlighted card visuals must not drive continuous rendering work

A concert card's visual treatment MUST NOT force the browser to recompute style or
layout on every animation frame while the timetable is idle. This applies in
particular to highlighted (hype-matched) cards, whose emphasis effect must not run
a perpetual per-frame style/paint invalidation.

#### Scenario: Idle timetable does no continuous rendering work

- **WHEN** the timetable is displayed and the fan is not interacting with
  it
- **THEN** over a 3-second idle capture on the reference profile, the Recalculate
  Style and Layout self-time attributable to card visuals is negligible (no ongoing
  per-frame recalculation)

#### Scenario: Reduced motion is respected

- **WHEN** the fan's system requests reduced motion (`prefers-reduced-motion:
  reduce`)
- **THEN** the timetable presents cards without animated motion

### Requirement: The timetable frame paints without data

The timetable's data-independent structure — the stage header naming
the lanes, and the lane columns themselves — SHALL be painted as soon as the
route's view attaches, before any concert data is available. While data is
pending the view SHALL present a placeholder shaped like the timetable, and it
SHALL NOT present an empty state. An empty state SHALL be shown only once a load
has settled and genuinely returned no concerts; it SHALL NOT be derived from the
rendered group count alone, which cannot distinguish "not yet assigned" from
"genuinely zero".

#### Scenario: Frame appears before any concert data

- **WHEN** a fan navigates to the timetable and the concert data has not arrived
- **THEN** the stage header and lane columns SHALL be visible
- **AND** a timetable-shaped loading placeholder SHALL occupy the lanes
- **AND** neither the "no concerts" empty state nor the guest empty state SHALL
  be rendered

#### Scenario: Empty state waits for a settled load

- **WHEN** a load settles and returns zero concerts
- **THEN** the empty state SHALL be rendered
- **AND** it SHALL NOT have appeared at any earlier point during that load

### Requirement: Re-entry restores the date the fan was looking at

On re-entry to a timetable the fan has already seen, the cached content SHALL be
restored showing the same date group the fan left it on, at any scroll depth.

The position SHALL be remembered as the date it identifies, not as a pixel
offset, because the dates above it are not all built after the trip and a pixel
offset would denote a different place. The window SHALL be built around the
remembered date, so the date exists when the view is positioned on it and the
fan never sees the timetable at the top first.

A date that is no longer in the list SHALL leave the window at the nearest
later date rather than fail.

#### Scenario: Re-entry restores the same date, at any depth

- **WHEN** a fan scrolls deep into the timetable, navigates to another tab, and
  returns
- **THEN** the first paint of the timetable SHALL show the same date group it
  showed when they left
- **AND** this SHALL hold as far down the timetable as the content goes, not only
  near the top

#### Scenario: The anchored date is gone

- **WHEN** the timetable is restored but a background refresh has dropped the
  date the fan left it on
- **THEN** the view SHALL show the nearest later date that remains
- **AND** SHALL NOT reset to the top or fail

### Requirement: Page identity paints independent of the timetable render

On timetable tab-switch re-entry, the page identity — the shell header title and
the active bottom-nav tab — SHALL NOT be held back by an unbounded timetable
render. The re-entry render SHALL be bounded by the rendered window, so that page
identity and the restored timetable appear in the tap's next paint within the
interaction budget, whatever the number of loaded dates. Reflecting timetable
render state SHALL NOT be performed in a pre-activation route lifecycle hook.
Re-entry SHALL NOT lose the background refresh, the data-ready
celebration/onboarding latch, or an in-flight deep-link resolution.

#### Scenario: Header and nav switch before the timetable renders

- **WHEN** an authenticated fan with a populated, previously-cached timetable taps
  the timetable navigation tab from another tab
- **THEN** the header title, the active tab and the restored timetable SHALL
  appear in the tap's next paint, with the tap's Interaction to Next Paint at
  most 200 ms on the reference profile
- **AND** the render work for that interaction SHALL be bounded by the rendered
  window, not by the full set of loaded date groups

#### Scenario: Deferring the render preserves load-path side effects

- **WHEN** the re-entry cached render is reflected from the component lifecycle
- **THEN** the background refresh SHALL still fetch and swap in fresh data
- **AND** the data-ready celebration / onboarding-completion latch SHALL still
  fire once when due, and a pending `/timetable?concert=:id` deep-link SHALL still open
  the detail sheet

### Requirement: The timetable renders a window of dates around the fan

The timetable SHALL build only the date groups in a window around where the fan
is looking, not every loaded date. On a first visit the window starts at the
first date; on re-entry it starts at the date the fan left the timetable on;
after a month jump it starts at the first date of the target month, and the
dates between the old window and the target are not built. As the fan scrolls
toward either edge of the window, further dates SHALL be added on that side
before the fan reaches the edge, so scrolling never stops at an artificial end.
Adding dates above the fan SHALL NOT move what the fan is looking at. While a
month jump is still scrolling, no dates SHALL be added; adding resumes when the
scroll ends. Dates outside the window SHALL NOT be built. Lane alignment with
the stage header SHALL hold for every group.

#### Scenario: Only the window is built

- **WHEN** a timetable with 225 loaded dates is first displayed or restored on re-entry
- **THEN** at most 24 date groups SHALL be built
- **AND** the number built SHALL NOT depend on how many dates are loaded

#### Scenario: Scrolling down reaches every later date

- **WHEN** the fan scrolls toward the last built date
- **THEN** later dates SHALL be added before the fan reaches the end of the
  built content
- **AND** continuing to scroll SHALL reach the last loaded date

#### Scenario: Scrolling up from a restored date reaches earlier dates without a jump

- **WHEN** the timetable was restored deep in the list and the fan scrolls up
- **THEN** earlier dates SHALL be added above
- **AND** the date the fan is looking at SHALL stay where it is on screen while
  they are added

#### Scenario: A month jump builds only around the target month

- **WHEN** the fan jumps from November to a December that starts 40 loaded dates later
- **THEN** at most 24 date groups SHALL be built after the jump
- **AND** the November dates the fan scrolled past SHALL be built again only when
  the fan scrolls up to them, with the date the fan is looking at staying where
  it is on screen

#### Scenario: Lanes stay aligned in every built group

- **WHEN** any date group is built, including one added while scrolling
- **THEN** its lane columns SHALL align with the stage header's columns

### Requirement: Closing the detail sheet keeps the timetable's filters in the URL

When the concert sheet closes by the sheet's own means (light dismiss or swipe down), the URL SHALL return to the timetable URL the fan was on when the sheet opened, its query parameters included and `concert` removed, so the URL always restores the timetable the fan is looking at. A sheet auto-opened from a `/timetable?concert=:id` deep-link SHALL close to the timetable URL carrying the artist filter the deep-link derived. Closing SHALL still revert the URL via `history.replaceState` without triggering router navigation, and closing by the browser back button SHALL remain the browser's own navigation.

#### Scenario: Closing keeps the active filters in the URL

- **WHEN** the detail sheet is opened while the timetable is filtered (for example `/timetable?artists=<id>`, a journey facet or a `from` date)
- **AND** the fan closes the sheet by light dismiss or swipe down
- **THEN** the URL SHALL be that same filtered timetable URL, query parameters included
- **AND** reloading that URL SHALL show the same filtered timetable the fan was looking at

#### Scenario: Closing a deep-linked sheet returns to the filtered timetable URL

- **WHEN** the fan closes a detail sheet that was auto-opened from a `/timetable?concert=:id` deep-link
- **THEN** the URL SHALL be `/timetable?artists=<concert.artistId>`, the filter the deep-link derived
- **AND** reloading that URL SHALL show the same filtered timetable

### Requirement: Concert sheet

The system SHALL provide a detail view for a selected discovered concert using a popover-based sheet (not a modal dialog), so that a guide can be shown above it. A first-party concert (one whose Series belongs to an Organizer) SHALL NOT open the sheet; tapping its card opens its Concert page instead (see "Timetable routes event selection and shows its loading states").

#### Scenario: Open detail from timetable

- **WHEN** a user taps a discovered concert's card on the timetable
- **THEN** the system SHALL open a bottom sheet displaying the concert detail
- **AND** the sheet SHALL be shown with `showPopover()` as a non-modal `popover="manual"` sheet, so it never blocks the page behind it and a guide's tutorial screen can still appear above it
- **AND** the sheet element SHALL be a `<dialog>` providing native dialog semantics (implicit `role="dialog"`)
- **AND** the URL SHALL gain `concert=<id>` next to the timetable's other query parameters (for example `/timetable?artists=<artistId>&concert=<id>`) via `history.pushState` without triggering full page navigation
- **AND** the sheet SHALL be anchored flush to the bottom edge of the viewport

#### Scenario: Display venue information

- **WHEN** the concert detail view is open
- **THEN** it SHALL display the venue name (`listed_venue_name`)
- **AND** when `venue.admin_area` is available it SHALL display the administrative area as the human-readable localized prefecture name (the mapped `locationLabel`), NOT the raw ISO 3166-2 subdivision code (e.g. it SHALL render `東京都`, never `JP-13`)
- **AND** when `venue.admin_area` is absent it SHALL omit the administrative-area line

#### Scenario: Google Maps link

- **WHEN** the concert detail view is open
- **THEN** it SHALL render a tappable link that opens Google Maps with a query composed of venue name and admin area
- **AND** the link's visible label SHALL be sourced from the `concertSheet.openInGoogleMaps` i18n key

#### Scenario: Ticket / official info link

- **WHEN** the concert detail view is open and `source_url` is present
- **THEN** it SHALL render a button linking to `source_url` in a new tab
- **AND** the button's visible label SHALL be sourced from the `concertSheet.viewOfficialInfo` i18n key

#### Scenario: Display ticket journey status

- **WHEN** the concert detail view is open
- **AND** the user has a ticket journey for this event
- **THEN** the sheet SHALL display the current ticket journey status
- **AND** the displayed status text SHALL be sourced from `concertSheet.journeyStatus.<value>` (not the raw enum string)
- **AND** the sheet SHALL provide the ticket sale notification button for Tracking (hidden while the status is Paid, as the concert sheet surface states) and the row of the other four statuses
- **AND** each control in that row SHALL have its label sourced from `concertSheet.journeyStatus.<value>`, and the notification button SHALL take its labels from `concertSheet.notify.*`

#### Scenario: Set ticket journey status from detail view

- **WHEN** the user selects a new status from the journey status controls and the change is saved
- **THEN** the displayed status SHALL update to reflect the change, on the sheet and on the Timetable as the story stories/track-ticket-journey describes

#### Scenario: Start tracking from detail view

- **WHEN** the concert detail view is open
- **AND** the user has no ticket journey for this event
- **THEN** the sheet SHALL provide a control to begin tracking (set initial status)

#### Scenario: Remove ticket journey from detail view

- **WHEN** the user presses the selected status button (or the notification button while it reads 「…受け取り中 ✓」) and the removal is saved
- **THEN** the status display SHALL revert to the untracked state
- **AND** the sheet SHALL show no separate control for removing the status

#### Scenario: Dismiss sheet by tapping outside it or pressing Escape

- **WHEN** the detail sheet is open
- **AND** the user taps the dimmed area above the sheet or presses Escape
- **THEN** the sheet SHALL close
- **AND** the URL SHALL revert to the timetable URL via `history.replaceState`

#### Scenario: Dismiss sheet via swipe down

- **WHEN** the detail sheet is open
- **AND** the user swipes the sheet down until its body leaves the viewport
- **THEN** the sheet SHALL call `hidePopover()` and the URL SHALL revert to the timetable URL

#### Scenario: Dismiss sheet via browser back button

- **WHEN** the detail sheet is open
- **AND** the user presses the browser back button (triggering a `popstate` event)
- **THEN** the sheet SHALL close via `hidePopover()`
- **AND** the sheet SHALL NOT call `history.replaceState` (the browser has already navigated back)

### Requirement: Timetable routes event selection and shows its loading states

`timetable-route` SHALL handle event selection and loading/empty states directly. Selecting a first-party concert SHALL navigate to its Concert page (`/concerts/:id`); selecting a discovered concert SHALL open the `concert-sheet` dialog. Returning from the Concert page SHALL show the timetable at the date the fan left it on.

#### Scenario: Event selection handled by timetable
- **WHEN** a user taps a discovered concert's card in the concert list
- **THEN** `timetable-route` SHALL handle the `event-selected` custom event and open the `concert-sheet` dialog

#### Scenario: First-party concert opens its concert page
- **WHEN** a user taps the card of a concert whose Series belongs to an Organizer, in the timetable
- **THEN** the app SHALL navigate to `/concerts/<id>` and SHALL NOT open the detail sheet

#### Scenario: Back from the concert page
- **WHEN** the fan opened a Concert page from a card dated 2026-11-20 deep in the timetable and goes back
- **THEN** the timetable shows the timetable at 2026-11-20

#### Scenario: Loading and empty states
- **WHEN** the fan's concerts are still loading
- **THEN** the timetable SHALL show its loading placeholder in place of the lanes, and no empty state
- **WHEN** they have loaded and none match
- **THEN** the timetable SHALL show the empty state with a link to Discovery

### Requirement: Empty timetable offers the Concerts view

Whenever the timetable shows an empty timetable to a signed-in fan, the empty state SHALL offer, next to its link to Discovery, a second link that opens the Concerts view on Discovery (`/discovery?view=concerts`). This holds for the fan who follows no artist and for the fan whose followed artists have no concert to show. A guest's empty state SHALL offer only the link to Discovery, since the Concerts view is a signed-in fan's.

#### Scenario: Guest with no follows
- **WHEN** a guest who follows no artist opens the timetable
- **THEN** the empty state shows the link to Discovery and no link 「ライブを探す」

#### Scenario: Signed-in fan with no follows
- **WHEN** a signed-in fan who follows no artist opens the timetable
- **THEN** the empty state shows the link to Discovery and a link 「ライブを探す」
- **AND** tapping 「ライブを探す」 opens Discovery on the Concerts view

#### Scenario: Followed artists with nothing to show
- **WHEN** a signed-in fan follows artists but none of them has a concert to show
- **THEN** the empty state shows the link to Discovery and the link 「ライブを探す」
- **WHEN** a guest follows artists but none of them has a concert to show
- **THEN** the empty state shows the link to Discovery only

#### Scenario: Timetable with concerts
- **WHEN** the timetable shows at least one concert
- **THEN** no link to the Concerts view is shown on the timetable

### Requirement: The ticket section shows the four statuses in one row

The concert sheet's ticket section SHALL show the ticket sale notification button on its own full-width row and the other four statuses as one row of compact buttons in journey order, 📝 申込済み › 💰 当選・未入金 › 🎟️ 入金済み, followed by 💔 落選 set apart by a separator. The row SHALL keep every status's canonical label, icon and hue, wrap rather than overflow on a narrow screen, and give each button a tap target of at least 48px.

#### Scenario: One row for four statuses

- **WHEN** the ticket section is displayed for a signed-in fan on a 390px-wide screen
- **THEN** the four status buttons are laid out in one row in journey order, with 落選 after a separator
- **AND** the `›` connectors sit between 申込済み, 当選・未入金 and 入金済み

#### Scenario: Narrow viewport does not overflow

- **WHEN** the row cannot fit on one line
- **THEN** the row wraps rather than overflowing horizontally

#### Scenario: Canonical presentation kept

- **WHEN** any status button is rendered
- **THEN** its label, icon and hue come from the canonical journey-status presentation map, and its tap target is at least 48px

### Requirement: Month-jump buttons move the timetable between months

The timetable SHALL offer two month-jump buttons, previous month and next month, side by side in one capsule above the action menu. The previous-month button SHALL move the timetable so that the first date of the month before the month at the top of the screen is at the top; the next-month button SHALL do the same for the month after it. A button SHALL be hidden when no loaded date lies in a month in its direction. In a browser that can tell whether a list has been scrolled from its top, both buttons SHALL stay hidden until the fan has scrolled the timetable away from its top; in other browsers the buttons SHALL be shown from the start. In every browser the rule that hides a button with no month in its direction SHALL still apply, and both buttons SHALL be hidden while the action menu's action list is open. Each button SHALL show an icon only, and SHALL be named for assistive technology with the target month (for example "12月へ移動" / "Go to December"). The move SHALL scroll smoothly, and SHALL be instant when the fan has asked the system for reduced motion. A move SHALL NOT add a browser history entry.

#### Scenario: Next month from the middle of November

- **WHEN** the top of the screen shows a November date, December has loaded dates, and the fan taps the next-month button
- **THEN** the timetable shows the first loaded December date at the top of the screen
- **AND** the browser's back action still leaves the timetable, as before the tap

#### Scenario: Previous month

- **WHEN** the top of the screen shows a December date, November has loaded dates, and the fan taps the previous-month button
- **THEN** the timetable shows the first loaded November date at the top of the screen

#### Scenario: No month in that direction

- **WHEN** the top of the screen shows a date in the last month that has loaded dates
- **THEN** the next-month button is hidden and the previous-month button is shown

#### Scenario: Not shown before the fan scrolls

- **WHEN** the timetable is first displayed and the fan has not scrolled it, in a browser that can tell whether a list has been scrolled from its top
- **THEN** neither month-jump button is shown

#### Scenario: First display in a browser that cannot tell whether a list has been scrolled

- **WHEN** the timetable is first displayed at its first loaded date, in a browser that cannot tell whether a list has been scrolled from its top, and later months have loaded dates
- **THEN** the next-month button is shown and the previous-month button is hidden

#### Scenario: Hidden while the action menu is open

- **WHEN** the fan opens the action menu's action list
- **THEN** both month-jump buttons are hidden until the list closes

#### Scenario: Named for assistive technology

- **WHEN** a screen reader focuses the next-month button while the top of the screen shows a November date
- **THEN** it announces the move to December in the active language

#### Scenario: Reduced motion

- **WHEN** the fan has asked the system for reduced motion and taps a month-jump button
- **THEN** the target month is shown at the top without a scrolling animation

### Requirement: The screen's address

The timetable SHALL be served at `/timetable`, with its filters and the open concert sheet carried as query parameters (`artists`, `journey`, `from`, `concert`). `/dashboard` SHALL NOT be an address of the timetable; it is an unknown address like any other.

#### Scenario: The timetable's address
- **WHEN** a fan taps the Timetable tab
- **THEN** the address bar shows `/timetable`

#### Scenario: The old address is gone
- **WHEN** a fan opens `/dashboard`
- **THEN** the app shows the not-found screen

### Requirement: The month-jump capsule fades in and out

The month-jump capsule SHALL fade in when it appears (the list is first scrolled or a jump is made) and fade out when it goes (the FAB's action list opens, or no month is left to jump to), over the `md.sys.spring.effects` duration (200 ms) with the effects spring's curve, instead of appearing and vanishing at once. Under reduced motion it fades over at most 100 ms.

#### Scenario: The capsule gives way to the FAB with a fade

- **WHEN** the capsule is showing and the FAB's action list opens
- **THEN** the capsule fades out over 200 ms and is then no longer rendered
- **AND** when the list closes it fades back in

### Requirement: Guest timetable follows the same date lower bound

The guest timetable SHALL show only the concert dates the signed-in timetable would show: on or after the active `from` date or, without one, on or after the current date at each concert's venue, both when it opens and after its resume refresh. Choosing an earlier date in the date filter SHALL show the earlier concerts again.

#### Scenario: Guest timetable hides past concerts

- **WHEN** a guest who follows artists with concerts before and after today opens `/timetable` with no date query parameter
- **THEN** only concerts on or after today at their venue SHALL be displayed
- **AND** past concerts of the followed artists SHALL NOT be displayed

#### Scenario: Guest's concert abroad still today at its venue

- **WHEN** a guest in Japan opens `/timetable` at 08:00 on 15 March, and a followed artist plays in London on 14 March, where it is still 14 March
- **THEN** that concert SHALL be displayed

#### Scenario: Guest looks back

- **WHEN** the guest chooses a date earlier than today in the date filter
- **THEN** the concerts on or after that date SHALL be displayed, without loading the list again when the guest has already loaded it

#### Scenario: Guest resume refresh keeps the cut

- **WHEN** a guest on `/timetable` returns the PWA to the foreground and the list is refreshed
- **THEN** only concerts on or after the timetable's lower bound SHALL be displayed

### Requirement: The month-jump capsule is translucent

The month-jump capsule SHALL be a translucent surface with a thin light edge, so the timetable's cards and their glow show through it, in place of an opaque disc. It SHALL NOT raise the timetable's median frame time while scrolling by more than 5 percent over the same scroll without the capsule, measured on the reference profile (4x CPU throttling); where blurring what is behind it would exceed that, the capsule SHALL be translucent without the blur. Its icon SHALL stay legible over the brightest card glow behind it, and its buttons keep their 48 px touch targets.

#### Scenario: A translucent capsule

- **WHEN** the capsule is shown over the timetable
- **THEN** its surface is translucent (an alpha below 1) with a 1 px light edge, not an opaque fill

#### Scenario: Over a lit card

- **WHEN** the capsule is over a card that is lit by its glow
- **THEN** the card's color shows through the capsule and the capsule's icon stays legible

#### Scenario: Scrolling stays as cheap

- **WHEN** the fan scrolls the timetable with the capsule shown on the reference profile
- **THEN** the median frame time is within 5 percent of the same scroll without the capsule

### Requirement: The live lineup images

The live lineup images SHALL show the upcoming concerts of one calendar year that the fan's Ticket Journey marks as Paid, Tracking, Applied or Unpaid, and no other concert: not one marked Lost, and not one without a journey. The year SHALL be the current year in Japan, or the next one in December. The filters set on Timetable SHALL NOT change the images. Each concert SHALL show its date, its artist's name and its venue's name. When several Artists perform, the concert's artist SHALL be the one the fan follows at the highest hype level, the earliest in display order among equals, as in a Notification (components/entity/notification).

There SHALL be two images of the same concerts, each carrying the app's name and the title 「2027 参戦予定」 (with the year in question), and no hashtag, closing line or address: the hashtag 「#2027年参戦予定」 goes into the text of the post (global/share-preview), and the address is the post's link. The height those took SHALL go to the concerts:
- **Festival poster**: the artists as a festival's line-up, the name larger the higher the artist's hype level. With 4 artists or fewer, and no concert in the band, each artist SHALL have a line of its own and the whole line-up SHALL grow, by up to 2.4 times, to fill the room between the title and the crowd (below 「チケット狙い中」 when it is shown), keeping the order of the sizes; this applies only when they fit that room at the samples' sizes, and with more artists, or when they do not fit, the poster keeps the sizes of the samples. Paid concerts form the line-up and the others stand under it in a smaller band; when no concert is Paid, the others form the line-up themselves, under 「チケット狙い中」.
- **Festival timetable**: three columns, AWAY STAGE, NEARBY STAGE and HOME STAGE, chosen by the artist's hype level and not by the distance to the venue, and one row for each month that has a concert; concerts in the same column and month are stacked.

In both, every concert SHALL be drawn in one style, in its artist's colour (the poster's names with their glow, the timetable's cards filled), whether it is Paid or not (the owner's check of 2026-12-18: white outlines looked poor); a Tracking, Applied or Unpaid concert differs only by its place, under 「チケット狙い中」 where the poster has a band. An artist at Watch SHALL be drawn as one at Home. The images SHALL show at most 12 concerts, Paid ones first and the soonest first among each, and say how many more there are when they leave any out. No text SHALL overlap other text or run off an image.

#### Scenario: Ticket Journey decides what is drawn
- **WHEN** a fan in December 2026 has a 2027 concert marked Paid, one marked Tracking, one marked Lost and one with no journey
- **THEN** both images show the Paid concert and the Tracking concert in one style, the Tracking one under 「チケット狙い中」 where the poster has a band, and neither of the others

#### Scenario: A poster of few artists fills its area
- **WHEN** a fan has 3 concerts of 3 artists at Nearby
- **THEN** the poster shows the 3 names one to a line down the middle, each larger than a Nearby name of the samples, and the lines end above the crowd

#### Scenario: Every concert has one style
- **WHEN** a fan has one Paid concert and four Tracking concerts
- **THEN** on the poster all five names are in their artists' colours with a glow, and on the timetable all five cards are filled; no name or card is in outline or dashed

#### Scenario: The column does not tell where the fan lives
- **WHEN** a fan living in Tokyo has an artist at Away and a Paid concert of that artist in Tokyo
- **THEN** the festival timetable shows the concert under AWAY STAGE

#### Scenario: Several artists play one concert
- **WHEN** a fan with Ado at Nearby and Vaundy at Away has a Paid concert where both perform
- **THEN** each image shows the concert once, under Vaundy and at the Away level

#### Scenario: A full year
- **WHEN** a fan has 12 marked concerts in 2027, one in each month
- **THEN** the festival timetable shows 12 rows, each named by its month, and no text overlaps

#### Scenario: One month in one column
- **WHEN** a fan has three marked concerts in May, all of artists at Away
- **THEN** the festival timetable stacks the three under AWAY STAGE in the row of May

#### Scenario: This year's concerts in December
- **WHEN** a fan on 2026-12-20 has a Paid concert on 2026-12-28 and one on 2027-02-20
- **THEN** the images are titled 2027 and show only the concert on 2027-02-20

#### Scenario: More concerts than fit
- **WHEN** a fan has 20 marked concerts in 2027
- **THEN** each image shows 12 of them and says 8 more

### Requirement: Share an image of upcoming concerts

Timetable SHALL offer a share action to a signed-in fan whenever it shows at least one upcoming concert, and SHALL NOT offer it to a guest: a guest has no Ticket Journey, so the images would always be empty, and account-only features are hidden from guests (stories/roam-app-as-guest "Account-Only Features Hidden, Not Blocked"). A guest shares the tier list from My Artists instead.

When the live lineup holds fewer than 3 concerts and there is a concert to offer (see "Picking concerts by tearing their tickets"), the action SHALL open that screen. Otherwise it SHALL open the share preview (global/share-preview) with the two live lineup images, the festival poster first; a live lineup with no concert and nothing to offer SHALL say 「2027年の参戦予定は、まだ空っぽ」 (with the year) and offer no share button. When the Ticket Journeys cannot be read the preview SHALL say so and offer to try again. The share's address SHALL carry the campaign values of a timetable share (stories/recommend-liverty-music-to-a-friend), and its usage analytics event SHALL state which images were shared and how many concerts they show.

#### Scenario: Share the live lineup
- **WHEN** a signed-in fan with 5 concerts in the live lineup uses the share action, keeps the poster selected and completes the share
- **THEN** the share sheet receives the festival poster and the Welcome address with `utm_campaign=timetable`, and one share event with the outcome completed, the poster and 5 concerts is sent

#### Scenario: Fewer than 3 concerts marked
- **WHEN** a signed-in fan with 1 concert in the live lineup, and followed artists with other concerts that year, uses the share action
- **THEN** the screen for picking concerts opens with that concert already among the stubs

#### Scenario: Nothing left to offer
- **WHEN** a signed-in fan with no marked concert of that year, and no concert to offer, uses the share action
- **THEN** the preview says the year's plans are still empty, and offers no share button

#### Scenario: A guest sees no share action
- **WHEN** a guest opens a Timetable that shows 12 concerts
- **THEN** the Timetable offers no share action

#### Scenario: Ticket Journeys cannot be read
- **WHEN** a signed-in fan uses the share action and reading the Ticket Journeys fails
- **THEN** the preview says the images could not be made and offers to try again

#### Scenario: Nothing to share
- **WHEN** Timetable shows no upcoming concert
- **THEN** the share action is not offered

### Requirement: Picking concerts by tearing their tickets

Timetable SHALL have a screen of its own, at `timetable/pick`, for a signed-in fan to mark concerts by tearing paper tickets; it is not a sheet, and going back returns to the Timetable. It SHALL offer the upcoming concerts of the live lineup's year by followed artists that have no Ticket Journey and are not first-party, those matching the fan's hype first and the soonest first, taking one concert of each artist before a second of any. It SHALL show them as a stack of tickets drawn like the virtual ticket, one on top, and three places for stubs holding the concerts already in the live lineup.

Pulling the top ticket to the right SHALL tear it along its perforation: the stub stays, goes to the stubs and marks the concert Tracking. Pulling it to the left SHALL throw it away, saving nothing; it comes round again after the others. Without dragging, tapping the stub or 「ちぎって Interest!」 SHALL tear it, tapping 「見送る」 SHALL throw it away, and the right and left arrow keys SHALL do the same. Tapping a stub torn on this screen SHALL bring its ticket back and remove the Tracking; a stub of a concert marked earlier SHALL NOT be removable here. When saving or removing fails, the screen SHALL return to what is saved and say so. Tearing and throwing SHALL sound like paper unless the fan has turned sound off, and with reduced motion the tickets SHALL change without flying.

When the stubs reach 3, or no concert is left to offer and at least 1 stub is held, the screen SHALL show the festival poster large, with 「共有する」, which hands the poster to the share sheet, and 「もっと追加」, which returns to the stack. While 3 or more stubs are held, the stack SHALL offer 「ポスターを見る」 to show the poster again. When the Ticket Journeys mark no concert as Paid, the poster draws the others as its line-up (see "The live lineup images").

#### Scenario: Tear a ticket
- **WHEN** a fan pulls the top ticket to the right past the tear
- **THEN** its stub joins the stubs, the concert is marked Tracking and the next ticket is on top

#### Scenario: Throw a ticket away
- **WHEN** a fan pulls the top ticket to the left
- **THEN** the next ticket is on top and nothing is saved

#### Scenario: Without dragging
- **WHEN** a fan taps the stub of the top ticket, then taps 「見送る」
- **THEN** the first concert is marked Tracking and the second is thrown away

#### Scenario: Put a stub back
- **WHEN** a fan taps a stub torn on this screen
- **THEN** that ticket is on top again and the concert has no Ticket Journey

#### Scenario: Saving fails
- **WHEN** a fan tears a ticket and saving the Tracking fails
- **THEN** the ticket is on top again, no stub is added and the screen says it could not be saved

#### Scenario: The third stub
- **WHEN** a fan with 2 concerts in the live lineup tears a ticket
- **THEN** the festival poster with the 3 concerts is shown with 「共有する」 and 「もっと追加」

#### Scenario: Going back
- **WHEN** a fan on this screen goes back
- **THEN** the Timetable is shown and the torn concerts are marked Tracking on it

### Requirement: The Timetable opens where the fan left it, its prompt card included

When the fan comes back to the Timetable from another screen, what was at the top of its list SHALL be at the top again. A prompt card above the first date counts as part of the list.

#### Scenario: Left at the top under the install card
- **WHEN** a fan who sees the install card above the first date goes to My Artists and comes back
- **THEN** the install card is at the top of the Timetable, with the first date below it
