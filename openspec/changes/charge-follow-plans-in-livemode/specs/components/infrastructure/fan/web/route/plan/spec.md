# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

### Requirement: The billing page opens from the Plan screen

When the FollowPlan's billing page is available, whatever the tier, the screen SHALL offer 「お支払い方法と領収書」, which opens the payment provider's billing page and returns to this screen.

#### Scenario: Fan back on LIVE HOUSE reads past receipts

- **WHEN** a fan whose HALL plan has ended opens the screen and taps お支払い方法と領収書
- **THEN** the payment provider's billing page opens for the fan
