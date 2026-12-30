# Bottom Nav Bar

## Purpose

Provides the primary bottom tab navigation for moving between the app's main routes, showing an animated selection state and switching the visible route immediately on tap without waiting for its data to load, hiding on fullscreen routes.

## Requirements

### Requirement: Conditional Navigation Display
The system SHALL conditionally show or hide the navigation bar based on the current route context. The navigation bar SHALL be visible on all pages except the Landing Page and auth callback. The shell-hosted page header SHALL follow the same visibility condition as the navigation bar.

#### Scenario: App shell uses CSS Grid layout with named areas
- **WHEN** the application shell renders
- **THEN** the root container SHALL use CSS Grid with `grid-template-areas: "header" "viewport" "dock" "nav"` and `grid-template-rows: auto 1fr auto auto`
- **AND** the container height SHALL be `100dvh` (dynamic viewport height)
- **AND** the shell-hosted `<page-header>` SHALL occupy the `header` area
- **AND** `<au-viewport>` SHALL be a direct child of the root container (no intermediate wrapper div) and SHALL be explicitly assigned `grid-area: viewport`
- **AND** `<au-viewport>` SHALL receive ONLY grid-area placement from `app-shell.css` (no other layout styling) — its block-size is determined by the `viewport` row's grid stretch. The explicit placement is required so the viewport never auto-places into the `auto` `header` row when the header/nav are hidden (which would collapse the route to zero block-size)
- **AND** the dock for docked controls (app-shell "Route content ends above a docked control") SHALL occupy the `dock` area between the viewport and the navigation bar, and SHALL take no height while no control is docked
- **AND** `<bottom-nav-bar>` SHALL be explicitly assigned `grid-area: nav`
- **AND** the navigation bar SHALL NOT use `position: fixed`, `position: absolute`, or the Popover API

#### Scenario: Navigation hidden on Landing Page and auth callback only
- **WHEN** the user is on the Landing Page or Auth Callback route
- **THEN** the system SHALL NOT display the bottom navigation bar
- **AND** the system SHALL NOT display the shell-hosted page header
- **AND** the `1fr` viewport row SHALL expand to fill the full `100dvh` height

#### Scenario: Navigation shown during onboarding (discover, timetable, my-artists)
- **WHEN** the user is on the Artist Discovery, Timetable, or My Artists route during onboarding
- **THEN** the system SHALL display the bottom navigation bar
- **AND** each tab SHALL open its screen when tapped, except the Timetable tab while the Discovery progress is below 100% (story complete-onboarding, "The Timetable tab is held until the onboarding progress is 100%")

#### Scenario: Navigation shown on post-onboarding routes
- **WHEN** the user is on the Timetable or post-onboarding routes
- **THEN** the system SHALL display the bottom navigation bar in the `nav` grid area
- **AND** the navigation bar SHALL include tab icons and labels for Timetable, Discovery, My Artists and Tickets, in that order, two on each side of an empty centre slot reserved for the action menu
- **AND** the navigation bar SHALL NOT include a Settings tab

#### Scenario: Navigation remains visible beneath area setup dialog
- **WHEN** the home-area prompt is displayed on the Timetable
- **THEN** the prompt SHALL render in the browser's Top Layer
- **AND** the bottom navigation bar SHALL remain in its normal grid position beneath the Top Layer
- **AND** the navigation bar SHALL be dimmed with the rest of the page, which is dimmed except the HOME column

#### Scenario: Navigation tabs carry their route names
- **WHEN** the bottom navigation bar renders
- **THEN** the Timetable tab link SHALL carry `data-nav="timetable"`, the route name, which identifies the tab for tests and analytics (no guide targets a navigation tab)
- **AND** the My Artists tab link SHALL carry `data-nav="my-artists"`

#### Scenario: Pages do not compensate for navigation bar height
- **WHEN** any route component renders inside the `<au-viewport>` element
- **THEN** the route component SHALL NOT apply viewport-relative height constraints (e.g., `100dvh`, `100vh`) or bottom padding (e.g., `pb-14`) to account for the navigation bar
- **AND** the CSS Grid layout SHALL ensure the route content fills the available space within the `1fr` track

### Requirement: App shell hides navigation on fullscreen routes
The app shell's navigation-visibility state SHALL be `false` for fullscreen routes and `true` for other routes.

#### Scenario: Fullscreen route
- **WHEN** the active route path is `welcome`, `auth/callback`, `auth/passkeys-callback`, or `timetable/pick`
- **THEN** the navigation SHALL be hidden

#### Scenario: Non-fullscreen route
- **WHEN** the active route path is `timetable` or `consent`
- **THEN** the navigation SHALL be shown

### Requirement: In-flight state is shown via the route's existing UI
While a menu-tab route's data is loading, the attached view SHALL present that route's existing loading indicator (spinner/skeleton) or empty state, and SHALL surface an error state if the fetch fails. This SHALL hold on re-entry as well as on first load: a route serving cached content SHALL present its loading indicator for as long as the content is not yet reflected, and SHALL NOT present an empty state during that window.

#### Scenario: Spinner shown immediately after attach
- **WHEN** a menu-tab route attaches with its fetch still in flight
- **THEN** the view SHALL render with `isLoading` true so the spinner/skeleton is visible from first paint
- **AND** the populated content SHALL replace it once the fetch resolves

#### Scenario: Fetch failure shows an error/empty state, not a frozen screen
- **WHEN** a menu-tab route's non-blocking fetch rejects with a non-abort error
- **THEN** the view SHALL display the route's error or empty state
- **AND** navigation SHALL NOT have been blocked by the failure

#### Scenario: Re-entry shows the loading presentation, never an empty flash
- **WHEN** a menu-tab route re-enters with cached content not yet reflected
- **THEN** the view SHALL show that route's loading presentation
- **AND** the route's empty state SHALL NOT be rendered at any point before the load has settled

### Requirement: Late-arriving data renders regardless of attach order
A menu-tab route's rendering SHALL be order-independent: whether the fetched data resolves before or after the view attaches, the resulting content (including canvas-seeded UI such as the Discovery bubbles) SHALL render correctly.

#### Scenario: Data resolves before the view attaches
- **WHEN** a non-blocking fetch resolves before the route's view finishes attaching
- **THEN** the attaching view SHALL pick up the already-present data and render it

#### Scenario: Data resolves after the view attaches
- **WHEN** a non-blocking fetch resolves after the route's view has attached
- **THEN** the observed data change SHALL update the rendered content (e.g. the canvas seeds artists once its context exists)

### Requirement: Active tab reflects the displayed route

The bottom navigation bar SHALL highlight exactly the tab whose route is
displayed, and no tab when the displayed route belongs to none. The tabs the
bar offers and the tab that is active SHALL come from the app's route
configuration, so adding or removing a tab is a change to that configuration
alone. A route that belongs to a tab's section without being the tab's own path
SHALL highlight that tab.

#### Scenario: Tab route displayed

- **WHEN** the displayed route is Timetable, Discovery, My Artists or Tickets
- **THEN** that tab SHALL be highlighted and every other tab SHALL NOT be

#### Scenario: Concert deep-link highlights Timetable

- **WHEN** the displayed route is a concert deep-link (`/timetable?concert=:id`)
- **THEN** the Timetable tab SHALL be highlighted

#### Scenario: Concert page highlights Timetable

- **WHEN** the displayed route is a Concert page (`/concerts/:id`)
- **THEN** the Timetable tab SHALL be highlighted

#### Scenario: Route outside every tab

- **WHEN** the displayed route belongs to no tab (for example Settings, an
  order detail or a legal document) while the navigation bar is shown
- **THEN** no tab SHALL be highlighted

### Requirement: Menu-tab navigation never waits on data
Every bottom-nav menu-tab route SHALL NOT block the router view swap on its data fetch. The route's `loading()` hook SHALL complete without awaiting network/RPC work, so the incoming view attaches immediately and the outgoing view is never held frozen waiting for data.

#### Scenario: Tapping a menu tab swaps the view immediately
- **WHEN** the user taps a bottom-nav menu tab whose route fetches data
- **THEN** the router SHALL attach the new route's view without waiting for the fetch to resolve
- **AND** the previous screen SHALL NOT remain displayed while the fetch is in flight

#### Scenario: Data fetch is kicked off non-blocking from loading()
- **WHEN** a menu-tab route's `loading()` hook runs
- **THEN** the data fetch SHALL be started as fire-and-forget (not awaited inside `loading()`)
- **AND** `loading()` SHALL resolve as soon as its synchronous prelude completes

### Requirement: A menu-tab route reflects cached content from the component lifecycle
A bottom-nav menu-tab route's `loading()` hook SHALL also not assign render-bound state from a cache; reflecting render state belongs to the component lifecycle. A route MAY reflect cached content before its first render when the render it causes is bounded by what the fan can see, so that re-entry shows the content in its first paint instead of a loading placeholder followed by the content.

#### Scenario: A cached result is reflected from the component lifecycle
- **WHEN** a menu-tab route can serve its content from a cache on re-entry
- **THEN** `loading()` SHALL NOT assign that cached content to render-bound state
- **AND** the cached content SHALL be reflected from the component lifecycle
- **AND** where it is reflected before the first render, the render it causes SHALL be bounded by what the fan can see

### Requirement: Every bottom-nav tab is covered, and blocking is a documented exception
The rule that a menu-tab route does not block the router view swap on its data fetch applies to every route reachable from the bottom nav, not to an enumerated subset: adding a tab brings that route under it. A route MAY deliberately block navigation on data when showing the incoming view in an intermediate state would be wrong (for example, parking an unverified fan before a payment step); such a case SHALL be documented as an exception at the call site.

#### Scenario: A newly added bottom-nav tab is covered
- **WHEN** a route is added to the bottom navigation
- **THEN** that route SHALL satisfy this requirement from the moment it appears in the nav
- **AND** no enumeration of route names SHALL be required to bring it into scope

### Requirement: Navigation bar size

The navigation bar SHALL be 64 px tall, not counting the safe area of the device, as in Material 3 Expressive.

#### Scenario: Bar height

- **WHEN** a screen with the navigation bar is opened on a phone without a bottom safe area
- **THEN** the bar is 64 px tall

#### Scenario: Bar on a phone with a home indicator

- **WHEN** the same screen is opened on a phone with a bottom safe area
- **THEN** the bar is 64 px tall plus the safe area, and the tabs stay above the safe area

### Requirement: Tab icon and label sizes

Tab icons SHALL be 24 px and tab labels SHALL use the label-medium style. On a bar narrower than 360 px, where four label-medium labels and the floating button do not fit side by side, the labels SHALL use the label-small size with no letter spacing instead (measured with Noto Sans JP, label-small alone leaves 1.5 px between two labels), so that no two labels touch and no tab's touch target overlaps the floating button.

#### Scenario: Bar on a 320 px screen

- **WHEN** a screen with the navigation bar is opened on a 320 px wide phone
- **THEN** the tab labels use the label-small size with no letter spacing, no two labels are closer than 4 px, and a tap in any tab's 48 px target never lands on the floating button

### Requirement: Selection controls show their selected state

Selection controls (bottom-nav tabs, filter chips) SHALL show their selected state driven by a real selection attribute (not hover), with a reduced-motion fallback. The selected bottom-nav tab SHALL show a pill behind its icon, the Material 3 active indicator, which spans the icon only and leaves the label outside it, and the pill SHALL be round from its first frame: no tab SHALL animate its corner radius, and nothing SHALL be drawn along a tab's top edge.

#### Scenario: Selecting a nav tab shows its pill

- **WHEN** a user selects a navigation tab
- **THEN** a pill appears behind the selected tab's icon, round from its first frame, and the tab's label takes the selected color and weight
- **AND** the tab's own corner radius does not change, and no line is drawn along its top edge

#### Scenario: Selection is driven by state, not hover

- **WHEN** the selected treatment is evaluated
- **THEN** it reflects the actual selected/`aria`-state attribute and does not trigger on hover alone

### Requirement: A selected filter chip keeps its shape

Filter chips SHALL NOT shape-morph — a Material 3 chip keeps its shape in every state; instead a chip signals selection with the `secondary-container` fill and a leading checkmark.

#### Scenario: Selecting a filter chip is clearly signalled without a shape morph

- **WHEN** a user selects a filter chip
- **THEN** the chip takes its selected treatment via the `secondary-container` fill and a leading checkmark
  (its shape is unchanged), avoiding a radius tween

### Requirement: Tab labels do not overlap at larger text

With the text size at 130% on a screen 360 px wide, the labels of the bottom navigation bar SHALL NOT overlap one another or the action menu.

#### Scenario: Larger text
- **WHEN** a fan views a tab page at 130% text size
- **THEN** every tab label is readable and apart from the others

### Requirement: A tab's state layer sits inside its pill

A navigation tab SHALL show its hover, focus and pressed state layers only inside the 56 × 32 px pill area behind its icon, with the pill's fully rounded shape, as Material 3's navigation bar does (`md.comp.nav-bar.item.active.hovered.state-layer.opacity` 0.08 for hover, the shared pressed opacity while pressed); the rest of the tab, its label included, SHALL show no state layer. The tab's touch target SHALL stay the whole tab.

#### Scenario: Pressing a tab on a phone
- **WHEN** the fan presses the My Artists tab on a touch screen
- **THEN** a rounded state layer appears in the 56 × 32 px area behind the icon, and nothing is drawn over the rest of the tab
- **AND** once the finger lifts, no state layer stays on the tab

#### Scenario: Tap anywhere in the tab
- **WHEN** the fan taps the tab's label
- **THEN** the tab is selected

### Requirement: A hover state layer appears only where the pointer can hover

On an unselected navigation tab the state layer SHALL appear in the pill's place without the pill's fill. A hover state layer SHALL appear only on a device whose primary pointer can hover, so a tap on a touch screen leaves no layer behind after the finger lifts.

#### Scenario: Hovering a tab with a mouse
- **WHEN** a mouse pointer rests over an unselected tab
- **THEN** a rounded state layer at 8% opacity appears behind its icon only

### Requirement: The bar keeps a centre slot and a notch around the action menu

The navigation bar SHALL keep a centre slot between its second and third tabs on every route where it is shown, so that the four tabs stay at the same positions on every route. While the action menu is shown, the bar SHALL cut a notch around the action menu in its top edge at the centre slot, including while the action menu is sunk under a snack bar (see action-menu "The action menu yields to a snack bar"), so that the sunk action menu reads as resting in its socket.

#### Scenario: Route with action menu actions
- **WHEN** the timetable is displayed and the action menu is shown
- **THEN** the bar's top edge SHALL have a notch around the action menu at the centre slot

#### Scenario: Tickets shows the action menu
- **WHEN** the Tickets route is displayed
- **THEN** the action menu is shown with the Settings item (see action-menu "The launcher ends with Settings on the tab pages")
- **AND** the bar's top edge SHALL have a notch around it

#### Scenario: action menu sunk under a snack bar
- **WHEN** the timetable is displayed with the action menu shown while a snack bar is open
- **THEN** the action menu SHALL rest sunk in the centre slot
- **AND** the bar's top edge SHALL keep the notch around it

#### Scenario: Tabs do not move between routes
- **WHEN** the user moves from the timetable (action menu shown) to Settings (action menu hidden)
- **THEN** each of the four tabs SHALL stay at the same horizontal position

### Requirement: No notch while the action menu is not shown

While the action menu is not shown, the navigation bar SHALL show no notch and the centre slot SHALL stay empty.

#### Scenario: Route without action menu actions
- **WHEN** the Settings route is displayed and the launcher has no item
- **THEN** the bar's top edge SHALL be straight, with no notch
- **AND** the centre slot SHALL be empty

### Requirement: The selected tab's icon hops and fills

When the fan selects a navigation tab, its icon SHALL change from its outlined form to its filled form and SHALL hop up by about 4 px and settle, with Material 3's fast spatial spring (350 ms), overshooting slightly; the tab SHALL NOT change its size. An unselected tab SHALL show the outlined form. Opening the app or moving between screens without the fan selecting the tab SHALL show the filled icon without the hop. Under reduced motion the icon SHALL change form without moving.

#### Scenario: Selecting My Artists
- **WHEN** the fan taps the My Artists tab while the Timetable is shown
- **THEN** the My Artists icon fills and hops once, and the Timetable icon returns to its outlined form

#### Scenario: Opening the app
- **WHEN** the app opens on the Timetable
- **THEN** the Timetable icon is filled and does not hop

#### Scenario: Reduced motion
- **WHEN** the fan selects a tab while `prefers-reduced-motion: reduce` is active
- **THEN** the icon fills without moving
