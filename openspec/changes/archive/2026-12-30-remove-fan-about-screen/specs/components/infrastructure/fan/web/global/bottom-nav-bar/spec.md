## MODIFIED Requirements

### Requirement: App shell hides navigation on fullscreen routes
The app shell's navigation-visibility state SHALL be `false` for fullscreen routes and `true` for other routes.

#### Scenario: Fullscreen route
- **WHEN** the active route path is `welcome`, `auth/callback`, `auth/passkeys-callback`, or `timetable/pick`
- **THEN** the navigation SHALL be hidden

#### Scenario: Non-fullscreen route
- **WHEN** the active route path is `timetable` or `consent`
- **THEN** the navigation SHALL be shown
