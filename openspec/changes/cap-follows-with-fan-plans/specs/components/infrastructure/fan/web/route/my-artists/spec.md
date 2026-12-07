## ADDED Requirements

### Requirement: A card shows the remaining follows when 3 or fewer remain

For a signed-in fan, My Artists SHALL show a card above the list when the fan can follow 3 or fewer more artists under their plan, and SHALL NOT show it otherwise. With 1 to 3 remaining it SHALL say 「あと{n}組フォローできるよ」; with none remaining it SHALL say 「{tier} でフォローできる{limit}組に達しました」. Either way it SHALL offer 「プランを見る」, which opens the Plan screen.

#### Scenario: Two remaining

- **WHEN** a LIVE HOUSE fan who follows 28 artists opens My Artists
- **THEN** a card says あと2組フォローできるよ and offers プランを見る

#### Scenario: Plenty remaining

- **WHEN** a HALL fan who follows 30 artists opens My Artists
- **THEN** no card is shown

#### Scenario: None remaining

- **WHEN** a LIVE HOUSE fan who follows 30 artists opens My Artists
- **THEN** a card says LIVE HOUSE でフォローできる30組に達しました and offers プランを見る

#### Scenario: Card opens the Plan screen

- **WHEN** the fan taps プランを見る
- **THEN** the Plan screen opens
