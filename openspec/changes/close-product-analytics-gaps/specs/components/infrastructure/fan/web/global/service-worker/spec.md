# Spec Delta

## ADDED Requirements

### Requirement: An opened push says that it is one

The usage analytics event the Service Worker sends when a fan opens a push notification SHALL state that the Notification was opened from the push, so it can be told apart from one opened in the notification center (`components/infrastructure/fan/web/route/notifications`).

#### Scenario: Opened push

- **WHEN** a fan opens the push of a new_concerts Notification
- **THEN** the opened event carries the Notification's id and states the push as its source
