## MODIFIED Requirements

### Requirement: Every Settings row shares one row layout

Every row of every card on the Settings page, with or without an icon, a current state, a switch, an action or a slider, SHALL use one row layout: a 24 px leading place, the label, its supporting text and a trailing place. A row without an icon SHALL keep the leading place empty, so every label of the page starts at the same distance from the card's edge. In a row whose text is one line, the icon, the label and the trailing control SHALL be centred on one another, and the row's content SHALL sit with equal space above and below it. A description SHALL span from the label's start to the card's trailing edge, under the trailing control.

#### Scenario: Labels line up
- **WHEN** a signed-in fan views Settings with sound effects on
- **THEN** the labels of every row, including the volume row and the About rows, start at the same distance from the card's edge

#### Scenario: A switch row without a description
- **WHEN** a signed-in fan views the Push Notifications row
- **THEN** its icon, label and switch are centred on one another and the space above and below them is equal

#### Scenario: A long description
- **WHEN** a fan opens the Analytics description on a 360 px wide screen
- **THEN** the description spans to the card's trailing edge

## ADDED Requirements

### Requirement: Plan row in the Account section

For a signed-in fan, the Account section SHALL hold a 「プラン」 row that shows the fan's current tier (LIVE HOUSE, HALL or ARENA) and opens the Plan screen. A guest SHALL NOT see it.

#### Scenario: HALL fan

- **WHEN** a HALL fan opens Settings
- **THEN** the Account section has a プラン row showing HALL, and tapping it opens `/settings/plan`

### Requirement: The About section links the 特商法 表記

The About section SHALL hold a 「特定商取引法に基づく表記」 row that opens the in-app `/legal/commercial-transactions` page, for a guest and a signed-in fan alike.

#### Scenario: Fan opens the disclosure

- **WHEN** a fan taps 特定商取引法に基づく表記 in the About section
- **THEN** the in-app `/legal/commercial-transactions` page opens
