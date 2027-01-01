# Spec Delta

## ADDED Requirements

### Requirement: Opening a notification from the center is recorded

Each time a fan taps an item in the notification center, the app SHALL send one usage analytics event with the Notification's id, its type, the path of the screen it opens and the notification center as the source. The path SHALL carry no query string. It is the same event that opening a push notification sends (`components/infrastructure/fan/web/global/service-worker`).

#### Scenario: Tap a new-concert item

- **WHEN** a fan taps a new_concerts item in the center
- **THEN** one opened event is sent with its id, the type new_concerts, the path of the screen it opens and the source notification center

#### Scenario: Marking read fails

- **WHEN** marking the tapped Notification read fails
- **THEN** the opened event is sent all the same, once
