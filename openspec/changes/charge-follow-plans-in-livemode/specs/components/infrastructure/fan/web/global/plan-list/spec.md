# Spec Delta

## MODIFIED Requirements

### Requirement: Buttons depend on where the list is shown

In the follow-limit sheet, the list SHALL give a 「このプランにする」 button only to tiers on sale that are bigger than the current one: filled for the next bigger tier, outlined for the rest. On the Plan screen it SHALL also give smaller tiers a 「このプランに戻す」 button, except a tier already scheduled, whose card SHALL say from when it applies and have no button. The current tier SHALL have no button, except 「このプランを続ける」 while a smaller tier is scheduled, which withdraws the scheduled change.

#### Scenario: Limit sheet at LIVE HOUSE

- **WHEN** the list is shown in the follow-limit sheet to a LIVE HOUSE fan
- **THEN** HALL has a filled このプランにする button, ARENA an outlined one, and LIVE HOUSE none

#### Scenario: Limit sheet at ARENA

- **WHEN** the list is shown in the follow-limit sheet to an ARENA fan
- **THEN** no tier has a button

#### Scenario: Plan screen at HALL

- **WHEN** the list is shown on the Plan screen to a HALL fan
- **THEN** LIVE HOUSE has このプランに戻す, ARENA has このプランにする, and HALL has no button

#### Scenario: Smaller tier already scheduled

- **WHEN** an ARENA fan whose plan becomes HALL at the end of the period opens the Plan screen
- **THEN** HALL says from when it applies and has no button, LIVE HOUSE has このプランに戻す, and ARENA has このプランを続ける

#### Scenario: Scheduled downgrade withdrawn

- **WHEN** a HALL fan whose plan returns to LIVE HOUSE at the end of the period taps このプランを続ける on HALL
- **THEN** the scheduled change is withdrawn and HALL no longer shows an end date

## ADDED Requirements

### Requirement: Paid tiers have no button before they are on sale

In production, while the app's payment mode is test, HALL and ARENA are not on sale: wherever the list is shown, neither SHALL have a 「このプランにする」 button, and below the tiers the list SHALL say 「有料プランは準備中です。もうしばらくお待ちください。」.

#### Scenario: Paid tiers not on sale yet

- **WHEN** a LIVE HOUSE fan sees the list in production while the payment mode is test, on the Plan screen or in the follow-limit sheet
- **THEN** HALL and ARENA are listed with their limits and prices and have no button, and the list says 有料プランは準備中です

#### Scenario: Paid tiers on sale

- **WHEN** a LIVE HOUSE fan sees the list in production while the payment mode is live
- **THEN** HALL and ARENA have このプランにする, and nothing says that they are being prepared

### Requirement: The card issuer's authentication is usable over the payment sheet

When the card issuer asks the fan to authenticate a plan payment (3D Secure), the issuer's window SHALL appear above the payment confirmation sheet and take the fan's input, and the sheet SHALL stay open until the authentication ends.

#### Scenario: The bank asks for a code

- **WHEN** a LIVE HOUSE fan taps the payment button for HALL and the card issuer asks for a code
- **THEN** the issuer's window is above the payment sheet, the fan can enter the code there, and HALL becomes the current plan once the payment goes through
