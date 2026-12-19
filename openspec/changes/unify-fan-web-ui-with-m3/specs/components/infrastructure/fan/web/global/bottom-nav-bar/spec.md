## MODIFIED Requirements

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
- **AND** each tab SHALL open its screen when tapped, except the Timetable tab while the Discovery progress is below 100% (story complete-onboarding, "Onboarding is one latched state")

#### Scenario: Navigation shown on post-onboarding routes
- **WHEN** the user is on the Timetable or post-onboarding routes
- **THEN** the system SHALL display the bottom navigation bar in the `nav` grid area
- **AND** the navigation bar SHALL include tab icons and labels for Timetable, Discovery, My Artists and Tickets, in that order, two on each side of an empty centre slot reserved for the action menu
- **AND** the navigation bar SHALL NOT include a Settings tab

#### Scenario: Navigation remains visible beneath area setup dialog
- **WHEN** the first-visit area setup dialog is displayed on the Timetable
- **THEN** the area setup dialog SHALL render in the browser's Top Layer (a `<dialog>` shown with `showPopover()`, the bottom-sheet convention)
- **AND** the bottom navigation bar SHALL remain in its normal grid position beneath the Top Layer
- **AND** the `::backdrop` pseudo-element SHALL visually dim the entire page including the navigation bar

#### Scenario: Timetable icon data attribute for coach mark targeting
- **WHEN** the bottom navigation bar renders
- **THEN** the Timetable tab link SHALL carry `data-nav="timetable"`, the route name, which identifies the tab for tests and analytics (no coach mark targets the navigation bar)
- **AND** the My Artists tab link SHALL carry `data-nav="my-artists"`

#### Scenario: Pages do not compensate for navigation bar height
- **WHEN** any route component renders inside the `<au-viewport>` element
- **THEN** the route component SHALL NOT apply viewport-relative height constraints (e.g., `100dvh`, `100vh`) or bottom padding (e.g., `pb-14`) to account for the navigation bar
- **AND** the CSS Grid layout SHALL ensure the route content fills the available space within the `1fr` track

## ADDED Requirements

### Requirement: A tab's state layer sits inside its pill

A navigation tab SHALL show its hover, focus and pressed state layers only inside the 56 × 32 px pill area behind its icon, with the pill's fully rounded shape, as Material 3's navigation bar does (`md.comp.nav-bar.item.active.hovered.state-layer.opacity` 0.08 for hover, the shared pressed opacity while pressed); the rest of the tab, its label included, SHALL show no state layer. On an unselected tab the state layer SHALL appear in the pill's place without the pill's fill. A hover state layer SHALL appear only on a device whose primary pointer can hover, so a tap on a touch screen leaves no layer behind after the finger lifts. The tab's touch target SHALL stay the whole tab.

#### Scenario: Pressing a tab on a phone
- **WHEN** the fan presses the My Artists tab on a touch screen
- **THEN** a rounded state layer appears in the 56 × 32 px area behind the icon, and nothing is drawn over the rest of the tab
- **AND** once the finger lifts, no state layer stays on the tab

#### Scenario: Hovering a tab with a mouse
- **WHEN** a mouse pointer rests over an unselected tab
- **THEN** a rounded state layer at 8% opacity appears behind its icon only

#### Scenario: Tap anywhere in the tab
- **WHEN** the fan taps the tab's label
- **THEN** the tab is selected

### Requirement: The bar keeps a centre slot and a notch around the action menu

The navigation bar SHALL keep a centre slot between its second and third tabs on every route where it is shown, so that the four tabs stay at the same positions on every route. While the action menu is shown, the bar SHALL cut a notch around the action menu in its top edge at the centre slot, including while the action menu is sunk under a snack bar (see action menu Menu), so that the sunk action menu reads as resting in its socket. While the action menu is not shown, the bar SHALL show no notch and the centre slot SHALL stay empty.

#### Scenario: Route with action menu actions
- **WHEN** the timetable is displayed and the action menu is shown
- **THEN** the bar's top edge SHALL have a notch around the action menu at the centre slot

#### Scenario: Tickets shows the action menu
- **WHEN** the Tickets route is displayed
- **THEN** the action menu is shown with the Settings item (see action menu Menu)
- **AND** the bar's top edge SHALL have a notch around it

#### Scenario: Route without action menu actions
- **WHEN** the Settings route is displayed and the launcher has no item
- **THEN** the bar's top edge SHALL be straight, with no notch
- **AND** the centre slot SHALL be empty

#### Scenario: action menu sunk under a snack bar
- **WHEN** the timetable is displayed with the action menu shown while a snack bar is open
- **THEN** the action menu SHALL rest sunk in the centre slot
- **AND** the bar's top edge SHALL keep the notch around it

#### Scenario: Tabs do not move between routes
- **WHEN** the user moves from the timetable (action menu shown) to Settings (action menu hidden)
- **THEN** each of the four tabs SHALL stay at the same horizontal position

## REMOVED Requirements

### Requirement: Centre slot and notch around the action menu
**Reason**: Rewritten under a new name, because scenarios that named the removed bottom banners are dropped or renamed.
**Migration**: See "The bar keeps a centre slot and a notch around the action menu" in this spec.
