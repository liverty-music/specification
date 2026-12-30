## REMOVED Requirements

### Requirement: Conditional Navigation Display

**Reason**: Its scenarios describe the CSS grid.

**Migration**: "The navigation bar and header show on every screen but the landing page and sign-in return"; the grid is in `design.md`.

### Requirement: A menu-tab route reflects cached content from the component lifecycle

**Reason**: It names a route hook and render state.

**Migration**: route/timetable "Page identity paints independent of the timetable render" and "Re-entry restores the date the fan was looking at"; route/tickets "The saved list stays in place while the live list is read". The rule about hooks is in `design.md`.

## ADDED Requirements

### Requirement: The navigation bar and header frame the screen

The navigation bar SHALL be shown on every screen except the fullscreen ones ("App shell hides navigation on fullscreen routes"), and the page header never where the bar is hidden. The header stays at the top, the bar at the bottom, and the screen fills the space between.

#### Scenario: Header, screen and navigation bar stack

- **WHEN** a screen with the navigation bar is shown
- **THEN** the header is at the top, the screen below it and the navigation bar at the bottom
- **AND** a control docked above the bar takes room only while it is shown

#### Scenario: Navigation hidden on fullscreen screens
- **WHEN** the user is on a fullscreen screen, such as the landing page or the sign-in return
- **THEN** the system SHALL NOT display the bottom navigation bar
- **AND** the system SHALL NOT display the shell-hosted page header
- **AND** the screen SHALL fill the whole height

#### Scenario: Navigation shown during onboarding (discover, timetable, my-artists)
- **WHEN** the user is on the Artist Discovery, Timetable, or My Artists route during onboarding
- **THEN** the system SHALL display the bottom navigation bar
- **AND** each tab SHALL open its screen when tapped, except the Timetable tab while the Discovery progress is below 100% (story complete-onboarding, "The Timetable tab is held until the onboarding progress is 100%")

#### Scenario: Navigation shown on post-onboarding routes
- **WHEN** the user is on the Timetable or post-onboarding routes
- **THEN** the system SHALL display the bottom navigation bar at the bottom of the screen
- **AND** the navigation bar SHALL include tab icons and labels for Timetable, Discovery, My Artists and Tickets, in that order, two on each side of an empty centre slot reserved for the action menu
- **AND** the navigation bar SHALL NOT include a Settings tab

#### Scenario: Navigation remains visible beneath area setup dialog
- **WHEN** the home-area prompt is displayed on the Timetable
- **THEN** the prompt SHALL cover the screen
- **AND** the bottom navigation bar SHALL stay in its place beneath the prompt
- **AND** the navigation bar SHALL be dimmed with the rest of the page, which is dimmed except the HOME column

#### Scenario: Navigation tabs carry their route names
- **WHEN** the bottom navigation bar renders
- **THEN** the Timetable tab link SHALL carry `data-nav="timetable"`, the route name, which identifies the tab for tests and analytics (no guide targets a navigation tab)
- **AND** the My Artists tab link SHALL carry `data-nav="my-artists"`

