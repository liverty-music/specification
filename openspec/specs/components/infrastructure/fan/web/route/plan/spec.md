# components/infrastructure/fan/web/route/plan Specification

## Purpose
The Plan screen shows a signed-in fan how many artists they follow against the limit of their plan, why bigger plans cost money, and the plan list; it also holds the keep picker, where the fan chooses which artists to keep when the limit drops.

## Requirements

### Requirement: The screen's address and entry points

The Plan screen SHALL be served at `/settings/plan` and opened from the Plan row in Settings and from the remaining-follows card on My Artists. A guest who opens the address SHALL be shown the sign-in invitation instead of the plans.

#### Scenario: Open from Settings

- **WHEN** a signed-in fan taps the Plan row in Settings
- **THEN** the Plan screen opens and the address bar shows `/settings/plan`

### Requirement: The screen shows the follow count, the reason and the plans

The screen SHALL show 「フォロー中 {n} / {limit}組」 with a bar for the fan's follow count against the current tier's limit, then the text 「Liverty Music は、フォロー中のアーティストの公式サイトやチケット情報を定期的にチェックして、新しいライブを探しています。フォローが増えるほどチェックする量も増えるため、31組目からは有料プランになります。」, then the plan list with the buttons for the Plan screen. The wording SHALL NOT mention AI.

#### Scenario: LIVE HOUSE fan with 28 follows

- **WHEN** a LIVE HOUSE fan who never started paying and follows 28 artists opens the screen
- **THEN** it shows フォロー中 28 / 30組, the explanation and the plan list, and no billing row

#### Scenario: A short screen

- **WHEN** a fan opens the screen on a phone whose screen is shorter than its content
- **THEN** the screen scrolls, so that every plan and its button can be reached

#### Scenario: Paying fan opens the billing page

- **WHEN** a HALL fan taps お支払い方法と領収書
- **THEN** the payment provider's billing page opens for the fan

### Requirement: The screen tells the fan about a scheduled change or a failed payment

While a smaller tier is scheduled, the screen SHALL say 「{date}から {next tier} になります」; when the fan then follows more artists than that tier allows, it SHALL add 「{date}までに選ばなかった場合は、Hype の高い順に{limit}組を残します。」 and offer 「残すアーティストを選ぶ」. While the latest renewal charge has failed, it SHALL say 「お支払いを確認できませんでした。カードを更新しないと LIVE HOUSE に戻り、30組を超えた分のフォローが外れます。」 and offer 「カードを更新する」 (the billing page) and, when the fan follows more than 30 artists, 残すアーティストを選ぶ.

#### Scenario: Return to LIVE HOUSE scheduled with 45 follows

- **WHEN** a HALL fan who follows 45 artists has LIVE HOUSE scheduled from 2027-01-07
- **THEN** the screen says 1月7日から LIVE HOUSE になります, that 30 artists are kept by hype level unless the fan picks, and offers 残すアーティストを選ぶ

#### Scenario: Renewal failed

- **WHEN** a HALL fan's renewal charge failed
- **THEN** the screen shows the failed-payment notice with カードを更新する

### Requirement: Texts about money on the Plan screen stay polite

The texts on the Plan screen about money SHALL stay polite.

#### Scenario: Money texts of a failed renewal are polite

- **WHEN** a HALL fan whose renewal charge failed opens the Plan screen
- **THEN** the texts about the failed payment are written politely, as in お支払いを確認できませんでした

### Requirement: The keep picker

The keep picker SHALL say 「{date}から{limit}組までになります。フォローを続けるアーティストを選んでください。」 (after a failed payment, where no date is known, 「LIVE HOUSE に戻ると{limit}組までになります。フォローを続けるアーティストを選んでください。」), list every artist the fan follows with its hype level, and show 「選択中 {n} / {limit}組」. Below the confirm button it SHALL say that when the date comes (after a failed payment: when the plan returns to LIVE HOUSE) without a choice, the artists are kept by hype level and the others are unfollowed.

#### Scenario: Picker after a failed renewal

- **WHEN** a HALL fan whose renewal failed and who follows 40 artists opens the picker
- **THEN** it says the limit that applies when the plan returns to LIVE HOUSE, with no date

### Requirement: The keep picker preselects artists and blocks a selection over the limit

The keep picker SHALL open with the fan's earlier picks selected, or, when there are none, with the artists the FollowPlan rule would keep (highest hype level first) selected. Selecting more than the limit SHALL disable the confirm button and say 「あと{n}組、選択を外してください。」.

#### Scenario: Picker opens preselected

- **WHEN** a HALL fan who follows 45 artists and picked none opens the picker for LIVE HOUSE
- **THEN** 30 artists are selected, those with the highest hype levels

#### Scenario: Too many selected

- **WHEN** the fan selects 32 artists with a limit of 30
- **THEN** the confirm button is disabled and the screen says あと2組、選択を外してください。

### Requirement: Confirming the keep picker stores the picks, then returns to the Plan screen

When the keep picker was opened to choose a smaller tier, the confirm button SHALL read 「この{n}組を残して {tier} に戻す」 and SHALL store the picks and then schedule that tier; when it was opened from a scheduled change or a failed payment, it SHALL read 「この{n}組を残す」 and only store the picks. Either way it SHALL then return to the Plan screen.

#### Scenario: Picking after a failed payment

- **WHEN** a HALL fan whose renewal failed opens the picker from the notice and confirms 30 artists
- **THEN** the button reads この30組を残す, the picks are stored, and no plan change is scheduled

#### Scenario: Fan confirms 30

- **WHEN** the fan confirms 30 artists for LIVE HOUSE
- **THEN** the picks are stored, LIVE HOUSE is scheduled from the end of the period, and a message and the Plan screen say so

### Requirement: The billing page opens from the Plan screen

When the FollowPlan's billing page is available, whatever the tier, the screen SHALL offer 「お支払い方法と領収書」, which opens the payment provider's billing page and returns to this screen.

#### Scenario: Fan back on LIVE HOUSE reads past receipts

- **WHEN** a fan whose HALL plan has ended opens the screen and taps お支払い方法と領収書
- **THEN** the payment provider's billing page opens for the fan
