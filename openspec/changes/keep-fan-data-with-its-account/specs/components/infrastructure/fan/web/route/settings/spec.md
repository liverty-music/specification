## MODIFIED Requirements

### Requirement: A browser that lost its push subscription gets a fresh one

When the browser has no active push subscription (e.g., after the push service invalidated it, a `410 Gone` cleanup on the backend, a PWA reinstall, or site-data clearing), even though permission is still granted, the system SHALL, for a signed-in fan with a loaded account who did not turn notifications off, create a fresh browser subscription with the configured VAPID application server key and register it via `PushSubscriptionService.Create`. Such a fan SHALL NOT stay silently unsubscribed.

#### Scenario: Auto re-subscribe when browser has no subscription but permission is granted

- **WHEN** the app resolves push state (e.g., on settings page load or app startup)
- **AND** the fan is signed in, the account is loaded and the fan did not turn notifications off on this browser
- **AND** browser notification permission is `granted`
- **AND** `PushManager.getSubscription()` returns `null`
- **THEN** the system SHALL call `PushManager.subscribe()` with the configured VAPID application server key
- **AND** SHALL register the resulting subscription via `PushSubscriptionService.Create`
- **AND** on success the UI toggle SHALL reflect the ON state
- **AND** the user SHALL NOT be prompted to re-grant notification permission

## ADDED Requirements

### Requirement: Notifications turned off stay off

When a fan turns notifications off, the browser SHALL remember it until notifications are turned on again there or the session ends, and the app SHALL NOT subscribe the browser by itself meanwhile. This memory decides only that; the toggle SHALL still show whether the browser is subscribed.

#### Scenario: Next start

- **WHEN** a fan turns notifications off, closes the app and opens it again
- **THEN** the browser is not subscribed and the toggle is off

#### Scenario: Turned on again

- **WHEN** the fan turns notifications on again and the browser loses its push subscription later
- **THEN** the app subscribes the browser again by itself

### Requirement: A consent choice holds in every tab

A change of the Analytics or the Session-replay toggle SHALL take effect in every open tab of the app, and a later change in another tab SHALL change only the toggle the fan touched.

#### Scenario: Older tab

- **WHEN** a fan has two tabs open, turns Analytics off in the first and then Session replay off in the second
- **THEN** both are off, and neither tab sends analytics events
