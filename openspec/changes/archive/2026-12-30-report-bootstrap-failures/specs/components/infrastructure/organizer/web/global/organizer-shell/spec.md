# Spec Delta

## ADDED Requirements

### Requirement: A script that throws is a failure to start
When the script the organizer console starts with is loaded but throws while it runs, or the browser cannot parse it, the organizer console SHALL show the static error screen of "A failure to start is readable and can be retried". It SHALL NOT reload itself for it, because the same script would throw again.

#### Scenario: The script throws
- **WHEN** the script the organizer console starts with is loaded and throws before the organizer console starts
- **THEN** the screen says アプリを起動できませんでした and offers a button that reloads the page
- **AND** the organizer console does not reload by itself
