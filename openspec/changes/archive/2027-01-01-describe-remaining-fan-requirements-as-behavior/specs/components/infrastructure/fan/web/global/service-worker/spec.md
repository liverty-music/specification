## REMOVED Requirements

### Requirement: Service Worker renews the subscription on pushsubscriptionchange

**Reason**: It names the worker and a browser event.

**Migration**: "Notifications keep arriving when the browser replaces the subscription".

### Requirement: The app registers its service worker via the platform's PWA registration mechanism

**Reason**: It is a build choice.

**Migration**: The update offer is global/snack-bar "A new version of the app is offered in a snack that stays", installing is global/home-screen-install; the registration is in `design.md`.

## ADDED Requirements

### Requirement: Notifications keep arriving when the browser replaces the subscription

When the browser replaces a fan's push subscription, notifications SHALL keep arriving: the app gets a new subscription without asking, also while it is closed, and registers it when it is next open. When no new one can be had, nothing is shown and the app keeps working.

#### Scenario: The subscription is replaced

- **WHEN** the browser replaces the subscription while the app is closed
- **THEN** a new one is made without a prompt and notifications arrive after the app is next opened

#### Scenario: Renewal cannot obtain a new subscription

- **WHEN** the browser replaces the subscription and no new one can be had, such as after permission is withdrawn
- **THEN** nothing is shown and the app keeps working

