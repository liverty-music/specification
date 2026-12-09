## MODIFIED Requirements

### Requirement: The center lists the fan's newest notifications

The notification center SHALL list the signed-in fan's notifications as NotificationUseCase.List returns them, at most 50, newest first. Each item SHALL be a card of its own showing its title, its headline as the most prominent line, its detail when it has one, its tour title in a quieter style, and when it was sent, relative to now for the last 24 hours (for example 2時間前 / 2 hours ago) and as month/day before that. Each item SHALL carry an icon and a color of its kind, never the color alone: a win (lottery_win, resale_win), a sale (ticket_sale_announcement, sales_reminder), new concerts (new_concerts), an application that ended without a ticket (lottery_loss, resale_entry_lapsed, resale_entry_lost), and a cancellation or refund (concert_cancelled, order_refunded). An unread item SHALL be marked as unread with a bar at its leading edge; a read item SHALL show its text in the muted text color, without fading the item. With no notification, the center SHALL say there is no notification yet. When the list cannot be loaded, the center SHALL show the error and a way to try again.

#### Scenario: Notifications listed
- **WHEN** a fan with three notifications, one of them read, opens the center
- **THEN** three items are shown newest first, two marked unread and one in the muted text color

#### Scenario: Push never reached the fan
- **WHEN** a fan who never allowed push notifications opens the center after a lottery_loss notification was sent
- **THEN** that notification is listed

#### Scenario: Empty
- **WHEN** a fan with no notification opens the center
- **THEN** the center says there is no notification yet

#### Scenario: A win reads at a glance
- **WHEN** a fan opens the center holding a lottery_win notification
- **THEN** its card shows the win icon, チケット当選!! as the most prominent line, the date and venue below it, and the tour title in a quieter style
