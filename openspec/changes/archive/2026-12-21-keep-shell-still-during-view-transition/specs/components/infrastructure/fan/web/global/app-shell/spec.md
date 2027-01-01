## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: Every fan screen has one main landmark
Each screen of the fan app SHALL expose exactly one main landmark, so that a screen reader can jump to the screen's content. The route component SHALL provide it: either a `<main>` element, or `role="main"` on the route's host element when its template has no single root element. The app shell SHALL NOT provide a second one around the route outlet.

#### Scenario: A fan screen has exactly one main landmark
- **WHEN** any route of the fan app is rendered, including the screens without the shell's chrome (`/welcome`, `/legal/*`)
- **THEN** the document SHALL contain exactly one `<main>` element or element with `role="main"`
