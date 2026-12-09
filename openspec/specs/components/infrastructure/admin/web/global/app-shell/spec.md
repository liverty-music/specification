# components/infrastructure/admin/web/global/app-shell Specification

## Purpose
What the admin console does around its screens: how it starts and what an operator sees when it cannot.

## Requirements

### Requirement: A failure to start is readable and can be retried

When the admin console fails before it starts, it SHALL replace the page with a static error screen. On it the screen SHALL say in Japanese that the app could not start, offer a button that reloads the page, and show text whose contrast with its background is at least 4.5:1, in the app's own colors.

#### Scenario: Configuration cannot be loaded
- **WHEN** the admin console's `/config.json` cannot be loaded
- **THEN** the screen says アプリを起動できませんでした in readable text and offers a button that reloads the page
