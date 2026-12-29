# components/infrastructure/fan/web/route/notifications Specification

## Purpose
The notification center (`/notifications`) lists every notification sent to the signed-in fan, newest first, whether or not its push reached a browser, and lets the fan open each one.

## Requirements

### Requirement: The center lists the fan's newest notifications

The notification center SHALL list the signed-in fan's notifications as NotificationUseCase.List returns them, at most 50, newest first. With no notification, the center SHALL say there is no notification yet. When the list cannot be loaded, the center SHALL show the error and a way to try again.

#### Scenario: Push never reached the fan
- **WHEN** a fan who never allowed push notifications opens the center after a lottery_loss notification was sent
- **THEN** that notification is listed

#### Scenario: Empty
- **WHEN** a fan with no notification opens the center
- **THEN** the center says there is no notification yet

### Requirement: Each notification is a card with its content and its read state

Each item in the notification center SHALL be a card of its own showing its title, its headline as the most prominent line, its detail when it has one, its tour title in a quieter style, and when it was sent, relative to now for the last 24 hours (for example 2時間前 / 2 hours ago) and as month/day before that. An unread item SHALL be marked as unread with a bar at its leading edge; a read item SHALL show its text in the muted text color, without fading the item.

#### Scenario: Notifications listed
- **WHEN** a fan with three notifications, one of them read, opens the center
- **THEN** three items are shown newest first, two marked unread and one in the muted text color

### Requirement: Each notification carries an icon and a color of its kind

Each item in the notification center SHALL carry an icon and a color of its kind, never the color alone: a win (lottery_win, resale_win), a sale (ticket_sale_announcement, sales_reminder), new concerts (new_concerts), an application that ended without a ticket (lottery_loss, resale_entry_lapsed, resale_entry_lost), and a cancellation or refund (concert_cancelled, order_refunded).

#### Scenario: A win reads at a glance
- **WHEN** a fan opens the center holding a lottery_win notification
- **THEN** its card shows the win icon, チケット当選!! as the most prominent line, the date and venue below it, and the tour title in a quieter style

### Requirement: Tapping an item marks it read and opens its link

Tapping an item SHALL mark its Notification read (NotificationUseCase.MarkRead) and open its link. A failure to mark it read SHALL NOT stop the link from opening.

#### Scenario: Tap an unread item
- **WHEN** a fan taps an unread lottery_win item
- **THEN** the Tickets screen opens and the item is read when the fan comes back to the center

### Requirement: Only a signed-in fan can open the center

Only a signed-in fan SHALL see the center: a guest who opens `/notifications` SHALL be shown a notice and sent to `/welcome`, and the center SHALL NOT be shown. The guest then sees the Welcome page with the notice (route/welcome "The screen's address").

#### Scenario: Guest
- **WHEN** a guest opens `/notifications`
- **THEN** a notice is shown, the guest is sent to `/welcome`, and the center is not shown
