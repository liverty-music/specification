## MODIFIED Requirements

### Requirement: The ticket section follows the venue and holds the official site button

The concert sheet SHALL show, in this order: the hero image when there is one, the event title as the sheet's heading and under it the artist (with the follow action beside the artist's name where the sheet offers one), the date and times with the add-to-calendar link, the venue with its map link, the out-of-range notice when it applies, and the ticket section. The ticket section SHALL hold, in this order, the ticket sale notification button, the row of the other four statuses for a signed-in fan, the push line when the status has one, and the button that opens the concert's official page (「公式サイトでチケットを見る」, EN "See tickets on the official site"). The sheet SHALL show no other button that opens the official page.

#### Scenario: Order of the sheet

- **WHEN** a signed-in fan opens the detail sheet of a concert with a hero image
- **THEN** the sheet shows the hero image, the event title and the artist, the date with 「カレンダーに追加」, the venue with its map link, and then the ticket section ending with 「公式サイトでチケットを見る」

#### Scenario: Back from the official site

- **WHEN** the fan opens 「公式サイトでチケットを見る」, enters a lottery there and comes back to the app
- **THEN** the sheet still shows the ticket section, with 申込済み in the row above the official site button

### Requirement: The push line says what the current status brings

Under the status controls the ticket section SHALL show a line only when it says something the notification button does not: the button already tells a fan who tracks a concert that they get its notifications, so no line repeats that. The line is shown for the statuses below and for no other (no status, Tracking with push on, Paid and Lost show none; Unpaid shows its own line):

| status | push is on for this browser | push is off for this browser |
|---|---|---|
| none | (no line) | (no line) |
| Tracking | (no line) | 通知がオフだよ, with the push offer |
| Applied | 発表日がわかる抽選は、結果発表の日にプッシュ通知します🔔 | 発表日がわかる抽選は、結果発表の日のプッシュ通知を受け取ろう🔔, with the push offer |
| Unpaid | 期限までに入金を済ませましょう | 期限までに入金を済ませましょう |

The English locale SHALL show equivalent texts (「Notifications are off」 for Tracking with push off). Where the fan is not eligible for the push offer, the line carries 「設定」 instead, as the notification prompt surface states.

#### Scenario: No status shows no line

- **WHEN** a signed-in fan with no status for the event opens the sheet
- **THEN** the ticket section shows the notification button and no line under the status row

#### Scenario: Tracking with push on

- **WHEN** a fan whose browser receives push has Tracking for the event
- **THEN** the ticket section shows no line under the status row

#### Scenario: Tracking with push off

- **WHEN** a fan whose notification permission is undecided has Tracking for the event
- **THEN** the line reads 「通知がオフだよ」 with the push offer

#### Scenario: Applied

- **WHEN** a fan whose browser receives push has Applied for the event
- **THEN** the line reads 「発表日がわかる抽選は、結果発表の日にプッシュ通知します🔔」
