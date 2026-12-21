## ADDED Requirements

### Requirement: The bell swings when a notification arrives

When a refresh of the notification list while the app is open (on return to the foreground, or after a push) raises the unread count and brings an unread notification the previous list did not hold, the bell SHALL swing from its top like a struck bell, about 14 degrees each way and dying out, with Material 3's slow spatial spring (650 ms), and its badge SHALL pop in from nothing with the fast spatial spring (350 ms), overshooting slightly. The bell SHALL NOT move when the count stays the same or falls, when a notification goes back to unread because marking it read failed, on a screen change, or for the first list read after the app starts. Under reduced motion the bell SHALL stay still and the badge SHALL fade in over at most 100 ms.

#### Scenario: A new notification while the app is open
- **WHEN** the unread count goes from 1 to 2 after the app returns to the foreground
- **THEN** the bell swings once and the badge pops in showing 2

#### Scenario: No change
- **WHEN** the fan moves between tabs and the unread count stays 2
- **THEN** the bell does not move

#### Scenario: Reduced motion
- **WHEN** the unread count rises while `prefers-reduced-motion: reduce` is active
- **THEN** the bell does not swing and the badge fades in over at most 100 ms

#### Scenario: Opening the app with unread notifications
- **WHEN** the fan opens the app and the first count the bell shows is 3
- **THEN** the bell does not swing and the badge shows 3
