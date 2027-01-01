## MODIFIED Requirements

### Requirement: The loss email states why the entry was lost

The message of LotteryEntry.SendLossEmail SHALL also state, by the entry's lost reason: that the entry was not drawn, that the entry won but its card could not be charged, so the win was cancelled, that the concert is 中止 (cancelled), so the entry ended, or that the sale was stopped, so the entry ended.

#### Scenario: Card could not be charged
- **WHEN** a fan's entry is announced Lost with the lost reason "card could not be charged"
- **THEN** the fan receives one email saying the entry won but the card could not be charged, so the win was cancelled

#### Scenario: Concert cancelled email
- **WHEN** a fan's entry is announced Lost with the lost reason "concert cancelled", whether it was Entered or Won
- **THEN** the fan receives one email saying the concert is cancelled, so the entry ended, and that nothing is charged; it does not say the entry was not drawn

#### Scenario: Sale stopped email
- **WHEN** a fan's entry is announced Lost with the lost reason "sale stopped"
- **THEN** the fan receives one email saying ticket sales for the concert were stopped, so the entry ended, and that nothing is charged; it does not say the concert is cancelled
