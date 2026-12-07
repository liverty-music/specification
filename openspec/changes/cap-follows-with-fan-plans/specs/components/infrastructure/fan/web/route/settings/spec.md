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
