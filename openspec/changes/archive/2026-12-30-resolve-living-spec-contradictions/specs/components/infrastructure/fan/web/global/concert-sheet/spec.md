## MODIFIED Requirements

### Requirement: The ticket section leads with the ticket sale notification button

Unless the status is Paid or the sheet is Welcome's demo, the ticket section SHALL start with one full-width button for the Tracking status. With no status, or a status other than Tracking, it SHALL read 「🔔 チケット販売の通知を受け取る」 (EN "🔔 Get ticket sale notifications"), shown as the section's primary button when the fan has no status or the status is 落選 (Lost), and as a secondary button otherwise; with Lost it SHALL read 「🔔 次のチケット販売の通知を受け取る」 (EN "🔔 Get notified of the next ticket sale").

#### Scenario: After losing

- **WHEN** a fan's status is 落選
- **THEN** the primary button reads 「🔔 次のチケット販売の通知を受け取る」 and pressing it sets Tracking

### Requirement: The ticket section follows the venue and holds the official site button

The ticket section, which comes after the venue in the concert sheet, SHALL hold, in this order, the ticket sale notification button (not with Paid), the row of the other four statuses for a signed-in fan, the push line when the status has one, and the button that opens the concert's official page (「公式サイトでチケットを見る」, EN "See tickets on the official site"). The sheet SHALL show no other button that opens the official page.

#### Scenario: Back from the official site

- **WHEN** the fan opens 「公式サイトでチケットを見る」, enters a lottery there and comes back to the app
- **THEN** the sheet still shows the ticket section, with 申込済み in the row above the official site button
