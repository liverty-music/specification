## ADDED Requirements

### Requirement: Push ends with the session

When a session ends, the app SHALL end the browser's push subscription before it leaves the page, so the browser shows no further notification of that account. While the server still accepts the session, it SHALL also remove the subscription there; when that fails or is no longer possible, the browser's part SHALL be done all the same. The browser's notification permission SHALL stay.

#### Scenario: Sign-out

- **WHEN** a fan with notifications on signs out, and a followed artist announces a concert an hour later
- **THEN** the browser shows no notification

#### Scenario: Server unreachable at sign-out

- **WHEN** a fan signs out and the server cannot be reached
- **THEN** the sign-out goes on and the browser's push subscription has ended

#### Scenario: Session rejected at the start

- **WHEN** the app starts with a session the identity provider rejects
- **THEN** the browser's push subscription has ended

### Requirement: Push comes back with the next sign-in

When a fan's User is loaded, in a browser that still has the permission, the app SHALL subscribe the browser for that fan without asking, unless notifications were turned off on this browser as Settings states. For a guest it SHALL create no push subscription.

#### Scenario: Same fan signs in again

- **WHEN** a fan who had notifications on signs out and signs in again
- **THEN** notifications arrive again without a question

#### Scenario: Guest with the permission

- **WHEN** a guest starts the app in a browser with the permission
- **THEN** no push subscription is created
