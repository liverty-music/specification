## ADDED Requirements

### Requirement: Every page's content can be reached by scrolling

The app shell SHALL let the fan scroll to the end of every page's content, whatever the screen's height, without the page declaring its own scrolling. The page header and the bottom navigation bar SHALL stay where they are, and the document root SHALL NOT scroll. A page that keeps a part fixed and scrolls another part SHALL behave as its own requirements say.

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

## MODIFIED Requirements

### Requirement: Overlay elements excluded from grid flow
All overlay custom elements (`pwa-install-prompt`, `toast-notification`, `error-banner`) SHALL be removed from normal document flow so they do not create implicit CSS Grid rows in the `app-shell` shell layout. The bottom navigation bar and page header SHALL stay pinned even under a standalone PWA pull-to-refresh / overscroll gesture, because the document root is a non-scrolling frame and scrolling is confined to inner scroll containers.

#### Scenario: Bottom nav stays at viewport bottom
- **WHEN** the timetable page has enough events to require scrolling (20+ concerts across multiple dates)
- **THEN** `bottom-nav-bar` SHALL remain visible and pinned at the bottom of the viewport at all times
- **AND** the `timetable-route` CE SHALL constrain all descendants to viewport height via a 2-layer height chain: `timetable-route` (grid, `block-size: 100%`) → `<main>` (scroll container, `overflow-block: auto`)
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
- **AND** the stage header SHALL be a `<header>` element that is a direct child of `timetable-route`, outside the `<main>` scroll container
- **AND** `timetable-route` SHALL use CSS Grid with named areas via the `grid-template` shorthand: `"stage-home stage-near stage-away" auto` / `"lane-home lane-near lane-away" minmax(0, 1fr)` / `1fr 1fr 1fr`
- **AND** the stage header SHALL use `grid-template-columns: subgrid` with `grid-column: stage-home / stage-away` (named area implicit lines)
- **AND** the scroll container and all intermediate elements (`.concert-scroll`, `.date-group-list`, `li`, `.lane-grid`) SHALL use `grid-template-columns: subgrid` to propagate the 3-column layout from the root grid

#### Scenario: Scroll container is properly constrained
- **WHEN** concert data overflows the viewport
- **THEN** the `<main .concert-scroll>` element's `scrollHeight` SHALL be greater than its `clientHeight`
- **AND** the scroll container SHALL be the only element in the height chain whose content is taller than itself; the page around it fills the viewport exactly, so it has nothing to scroll
- **AND** the scroll container SHALL declare `overscroll-behavior: contain` so a scroll-boundary bounce does not chain into the document root

#### Scenario: Overlay elements remain functional
- **WHEN** an overlay element activates (e.g., toast notification, error banner)
- **THEN** the overlay SHALL render correctly via the browser top-layer API, unaffected by the flow removal
