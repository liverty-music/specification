# Spec Delta

## MODIFIED Requirements

### Requirement: A card shows the remaining follows when 3 or fewer remain

For a signed-in fan, My Artists SHALL show a card above the list when the fan can follow 3 or fewer more artists under their plan, and SHALL NOT show it otherwise. With 1 to 3 remaining it SHALL say 「あと{n}組フォローできるよ」; with none remaining it SHALL say 「フォローできる上限に達しました」. Under either it SHALL name the plan and its limit, 「{plan}は{limit}組まで」, where {plan} is 「無料の LIVE HOUSE プラン」, 「HALL プラン」 or 「ARENA プラン」, and at the limit of a plan that has a bigger one it SHALL add 「もっとフォローしたいときは、プランを確認してください。」. A ring SHALL show the number remaining and how much of the limit is in use. Either way it SHALL offer 「プランを見る」, which opens the Plan screen.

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
