## MODIFIED Requirements

### Requirement: Stale subscription self-healing on settings load

For a signed-in fan whose account is loaded, who granted the notification permission and did not turn notifications off on this browser, the system SHALL bring the browser's push subscription and the one stored in the backend together by itself, whichever of the two is missing (see "A browser that lost its push subscription gets a fresh one"). For anybody else it SHALL NOT subscribe or register the browser by itself.

#### Scenario: Self-heal on settings page load

- **WHEN** the settings page loads for a signed-in fan whose account is loaded and who did not turn notifications off on this browser
- **AND** `PushManager.getSubscription()` returns a non-null subscription
- **AND** `PushSubscriptionService.Get` returns `NOT_FOUND` for that endpoint
- **THEN** the system SHALL call `PushSubscriptionService.Create` with the browser's existing subscription material
- **AND** on success, the UI toggle SHALL reflect the ON state
- **AND** the user SHALL NOT be prompted to re-grant notification permission

#### Scenario: Self-heal failure degrades to OFF

- **WHEN** the self-heal `subscribe()` or `Create` call fails
- **THEN** the UI toggle SHALL reflect the OFF state
- **AND** the system SHALL surface the error via standard frontend error handling
- **AND** SHALL NOT swallow the failure silently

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

### Requirement: Push Notification Toggle
The system SHALL allow users to control push notification delivery for the current browser session. The toggle's displayed state SHALL be derived from the backend push subscription record combined with the browser's `PushManager` state — never from `localStorage`. The memory of "Notifications turned off stay off" is apart from that state and SHALL NOT change what the toggle shows.

#### Scenario: Toggle state on page load — subscribed on this browser
- **WHEN** the Settings page loads
- **AND** `PushManager.getSubscription()` returns a non-null subscription
- **AND** `PushSubscriptionService.Get(endpoint)` returns an existing `PushSubscription`
- **THEN** the Push Notifications toggle SHALL display ON

#### Scenario: Toggle state on page load — not subscribed on this browser
- **WHEN** the Settings page loads
- **AND** `PushManager.getSubscription()` returns `null`
- **THEN** the Push Notifications toggle SHALL display OFF
- **AND** the system SHALL NOT call `PushSubscriptionService.Get` for a non-existent endpoint

#### Scenario: Toggle state on page load — browser has subscription but backend does not (self-heal)
- **WHEN** the Settings page loads
- **AND** `PushManager.getSubscription()` returns a non-null subscription
- **AND** `PushSubscriptionService.Get` returns `NOT_FOUND`
- **THEN** the system SHALL call `PushSubscriptionService.Create` with the browser's existing subscription material
- **AND** on success, the Push Notifications toggle SHALL display ON
- **AND** the user SHALL NOT be shown a permission prompt during self-heal

#### Scenario: Toggling notifications ON
- **WHEN** a user toggles the Push Notifications switch ON
- **THEN** the system SHALL call `PushManager.subscribe()` and `PushSubscriptionService.Create` with the resulting subscription material
- **AND** on success, the toggle SHALL reflect ON
- **AND** the system SHALL remove the memory that notifications were turned off, and SHALL NOT write any `localStorage` flag for the toggle's state

#### Scenario: Toggling notifications OFF (this browser only)
- **WHEN** a user toggles the Push Notifications switch OFF
- **THEN** the system SHALL call `PushSubscriptionService.Delete(endpoint)` with the current browser's endpoint
- **AND** the system SHALL call `PushSubscription.unsubscribe()` on the browser subscription object
- **AND** other browsers registered by the same user SHALL continue to receive notifications
- **AND** the browser SHALL remember that notifications were turned off
- **AND** the toggle SHALL reflect OFF

#### Scenario: Toggle state is not cached in localStorage
- **WHEN** the Settings page is rendered
- **THEN** the system SHALL NOT read `localStorage['userNotificationsEnabled']` to determine toggle state
- **AND** the `userNotificationsEnabled` key SHALL NOT appear in the `StorageKeys` catalog

#### Scenario: Turning OFF while the server cannot be reached
- **WHEN** a user toggles the switch OFF and `PushSubscriptionService.Delete` fails with Unavailable
- **THEN** the browser subscription is ended all the same, the browser SHALL remember that notifications were turned off, and the toggle SHALL reflect OFF

## ADDED Requirements

### Requirement: Notifications turned off stay off

When a fan turns notifications off, the browser SHALL remember it until notifications are turned on again there or the session ends, and the app SHALL NOT subscribe the browser by itself meanwhile. This memory decides only that; the toggle SHALL still show whether the browser is subscribed.

#### Scenario: Next start

- **WHEN** a fan turns notifications off, closes the app and opens it again
- **THEN** the browser is not subscribed and the toggle is off

#### Scenario: Another fan signs in

- **WHEN** fan A turned notifications off and signs out, and fan B signs in on the same browser, which still has the permission
- **THEN** the browser is subscribed for fan B

#### Scenario: Turned on again

- **WHEN** the fan turns notifications on again and the browser loses its push subscription later
- **THEN** the app subscribes the browser again by itself

### Requirement: A consent choice holds in every tab

A change of the Analytics or the Session-replay toggle SHALL take effect in every open tab of the app, and a later change in another tab SHALL change only the toggle the fan touched.

#### Scenario: Older tab

- **WHEN** a fan has two tabs open, turns Analytics off in the first and then Session replay off in the second
- **THEN** both are off, and neither tab sends analytics events
