# Spec Delta

## MODIFIED Requirements

### Requirement: A card shows the remaining follows when 3 or fewer remain

For a signed-in fan, My Artists SHALL show a card above the list only when the fan can follow 3 or fewer more artists under their plan. The card SHALL say 「あと{n}組フォローできるよ」, or 「フォローできる上限に達しました」 when none remain; name the plan (as the follow-limit sheet does) and its limit, 「{plan}は{limit}組まで」; show the number remaining and the share in use on a ring; and offer 「プランを見る」, which opens the Plan screen. At the limit of a plan that has a bigger one it SHALL add 「もっとフォローしたいときは、プランを確認してください。」.

#### Scenario: Two remaining

- **WHEN** a LIVE HOUSE fan who follows 28 artists opens My Artists
- **THEN** a card says あと2組フォローできるよ and offers プランを見る

#### Scenario: Plenty remaining

- **WHEN** a HALL fan who follows 30 artists opens My Artists
- **THEN** no card is shown

#### Scenario: None remaining

- **WHEN** a LIVE HOUSE fan who follows 30 artists opens My Artists
- **THEN** a card says フォローできる上限に達しました and 無料の LIVE HOUSE プランは30組まで, and offers プランを見る

#### Scenario: Card opens the Plan screen

- **WHEN** the fan taps プランを見る
- **THEN** the Plan screen opens
