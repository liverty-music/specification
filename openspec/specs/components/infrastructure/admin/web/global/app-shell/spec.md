# components/infrastructure/admin/web/global/app-shell Specification

## Purpose
What the admin console does around its screens: how it starts and what an admin sees when it cannot.

## Requirements

### Requirement: A failure to start is readable and can be retried

When the admin console fails before it starts, it SHALL replace the page with a static error screen. On it the screen SHALL say in Japanese that the app could not start, offer a button that reloads the page, and show text whose contrast with its background is at least 4.5:1, in the app's own colors. A script the admin console needs to start that cannot be loaded is such a failure; while the device is online the admin console SHALL first reload itself, at most once in 1 minute, and show the screen only when the script still cannot be loaded. When the script that reports this cannot be loaded either, the page is left to the browser's own reload.

#### Scenario: Configuration cannot be loaded
- **WHEN** the admin console's `/config.json` cannot be loaded
- **THEN** the screen says アプリを起動できませんでした in readable text and offers a button that reloads the page

#### Scenario: A script needed to start keeps failing
- **WHEN** a script the admin console needs to start cannot be loaded, and again after one reload
- **THEN** the screen says アプリを起動できませんでした and offers a button that reloads the page
- **AND** the admin console does not reload by itself again
