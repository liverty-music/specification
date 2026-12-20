# components/infrastructure/fan/web/global/plan-list Specification

## Purpose
The plan list is the one surface that shows the follow plans and lets a fan choose one. The Plan screen and the follow-limit sheet both show it; only the buttons differ by where it is shown. It includes the payment confirmation, which is the 特商法 (Specified Commercial Transactions Act) final confirmation of the plan.

## Requirements

### Requirement: The list shows every tier with its limit and price

The plan list SHALL show LIVE HOUSE, HALL and ARENA in that order, each with its name, 「{limit}組までフォロー」 and its price (「無料」, 「月300円 (税込)」, 「月700円 (税込)」), and SHALL mark the fan's current tier 「今のプラン」. Below the tiers it SHALL say 「有料プランは毎月自動で更新されます。いつでも変更・解約でき、解約しても、お支払い済みの期間の終わりまでは今のプランのまま使えます。」 with links to the 特定商取引法に基づく表記 and the 利用規約 (Terms of Service). The wording SHALL NOT mention AI.

#### Scenario: LIVE HOUSE fan

- **WHEN** a fan at LIVE HOUSE sees the plan list
- **THEN** the three tiers are listed with 30, 50 and 100 artists and 無料, 月300円 (税込), 月700円 (税込), and LIVE HOUSE is marked 今のプラン

#### Scenario: Legal links

- **WHEN** the plan list is shown, wherever it is shown
- **THEN** the auto-renewal sentence and the links to 特定商取引法に基づく表記 and 利用規約 are shown

### Requirement: Buttons depend on where the list is shown

Shown in the follow-limit sheet, the list SHALL give a 「このプランにする」 button only to tiers bigger than the current one: filled for the next bigger tier, outlined for the rest. Shown on the Plan screen, it SHALL also give smaller tiers a 「このプランに戻す」 button, except a tier already scheduled, whose card has no button, and, while a smaller tier is scheduled, give the current tier a 「このプランを続ける」 button that withdraws the scheduled change. The current tier otherwise has no button. Each tier's card on the Plan screen SHALL say from when a scheduled tier applies.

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

### Requirement: Paying for a first paid tier

When a LIVE HOUSE fan chooses HALL or ARENA, the list SHALL open a payment confirmation sheet that states the tier, 「{limit}組までフォローできます」, 「月{price}円 (税込)」, a year's total (「{12 × price}円 (税込)」), that the plan is available as soon as the payment completes, that the fan pays today and the plan renews automatically every month on the same day until cancelled, that the plan can be changed or cancelled at any time on the Plan screen, and that after cancelling the plan lasts to the end of the paid period with nothing refunded for the rest of it, with the 特定商取引法に基づく表記 and 利用規約 links, and takes the card in the same sheet. The fan pays with one button. While the payment is being confirmed the button SHALL show progress and accept no second tap. When the payment succeeds, the sheet SHALL wait up to 10 seconds for the new tier to show on the fan's plan, then close and say 「{tier} になりました」. When 10 seconds pass first, it SHALL say that the payment went through and the plan will be ready shortly, and SHALL keep reading the fan's plan for up to 5 minutes; until the paid tier shows or the 5 minutes pass, choosing HALL or ARENA again SHALL NOT open another payment and a snack SHALL say the payment is being reflected. A declined card SHALL be reported in the sheet so the fan can try another card, without closing it. When the server answers the request to pay that the fan already pays (the payment went through and the payment provider's notice has not reached the server yet, so the plan still reads LIVE HOUSE), the list SHALL NOT report a payment error or ask for a card; it SHALL wait, as after a successful payment, for the paid tier the fan already pays for, which may be the other one, and name that tier.

#### Scenario: Terms on the payment confirmation

- **WHEN** a LIVE HOUSE fan chooses HALL
- **THEN** the sheet shows 月300円 (税込), a year's total of 3,600円, that the plan renews until cancelled, when it can be used, how to cancel and that the rest of a period is not refunded

#### Scenario: Fan pays for HALL

- **WHEN** a LIVE HOUSE fan chooses HALL, enters a card and pays
- **THEN** the sheet closes, a message says HALL になりました, and the plan list marks HALL 今のプラン

#### Scenario: Card declined

- **WHEN** the card is declined
- **THEN** the sheet stays open with a message that the card could not be used, and the fan is still at LIVE HOUSE

#### Scenario: Plan not ready in time

- **WHEN** the payment succeeds and the new tier does not show within 10 seconds
- **THEN** a message says the payment went through and the plan will be ready shortly

#### Scenario: Choosing a plan again while the payment is reflected

- **WHEN** the payment succeeded, 10 seconds passed without the new tier, and the fan chooses HALL or ARENA again within 5 minutes
- **THEN** no payment sheet opens and a snack says the payment is being reflected

#### Scenario: Already paid before the notice arrived

- **WHEN** a fan whose payment for HALL went through, but whose plan still reads LIVE HOUSE, chooses HALL again
- **THEN** no card is asked for and no error is shown, and once HALL shows on the plan a message says HALL になりました

### Requirement: Moving between paid tiers

When a HALL fan chooses ARENA, the list SHALL ask for confirmation in a sheet that states ARENA's limit and price, the amount charged to the card on file today (「今日のお支払い {amount}円 (税込)」, said to be the price difference up to the date of the next charge) and the next charge with its date (「{date}に {amount}円 (税込)」), the amounts and the date all as quoted by the server and never computed by the app or taken from the plan read earlier, that ARENA renews every month until cancelled with a year's total of 8,400円 (税込), and that it can be changed or cancelled at any time on the Plan screen with nothing refunded for the rest of a period, with the 特定商取引法に基づく表記 and 利用規約 links, then change the tier without asking for the card again, charging what was shown, and say 「ARENA になりました」. When today's amount is 0, the sheet SHALL say that the difference is added to the next charge. The confirm button SHALL accept no tap until the amounts are shown; when they cannot be read, the sheet SHALL say so and offer to try again. When the server answers that the quote can no longer be used, the sheet SHALL read the quote again, show its amounts and date, say that the amounts were updated and wait for the fan to confirm again. When the change is refused because the card was declined or needs the fan's confirmation, the sheet SHALL say so and offer 「カードを更新する」, which opens the billing page. When a fan chooses a smaller tier, the list SHALL ask for confirmation stating that the change applies from the end of the current period with its date; when the fan follows more artists than the smaller tier allows, it SHALL first open the keep picker on the Plan screen instead. The confirm buttons SHALL name the tier chosen (「ARENA にする」, 「HALL に戻す」). Once a smaller tier is scheduled, from the confirmation or from the keep picker, a message SHALL say 「{date}から {tier} になります。それまでは今のプランのまま使えます。」.

#### Scenario: Terms on the upgrade confirmation

- **WHEN** a HALL fan chooses ARENA
- **THEN** the sheet shows today's amount, the date and amount of the next charge, that ARENA renews until cancelled with a year's total of 8,400円, that the rest of a period is not refunded, and the legal links

#### Scenario: Halfway through the period

- **WHEN** a HALL fan whose period ends in 15 days chooses ARENA and the quote is 200円 today and 700円 next
- **THEN** the sheet shows 今日のお支払い 200円 (税込) and 700円 (税込) on the end date

#### Scenario: Difference too small to charge today

- **WHEN** a HALL fan chooses ARENA a day before the renewal and the quote is 0円 today and 713円 next
- **THEN** the sheet shows 0円 today, 713円 on the end date, and that the difference is added to it

#### Scenario: Amounts cannot be read

- **WHEN** a HALL fan chooses ARENA and the quote fails
- **THEN** the sheet says the amount could not be read, offers to try again, and ARENA にする cannot be tapped

#### Scenario: Quote expired

- **WHEN** a HALL fan confirms ARENA on a sheet left open for over an hour
- **THEN** nothing is charged, the sheet shows the amounts read again and says they were updated

#### Scenario: Renewed while the sheet was open

- **WHEN** a HALL plan renews while the upgrade sheet is open and the fan confirms ARENA
- **THEN** nothing is charged, and the sheet shows the new amounts with the new period's end as the date of the next charge

#### Scenario: HALL to ARENA

- **WHEN** a HALL fan confirms ARENA
- **THEN** the fan is at ARENA at once and a message says ARENA になりました

#### Scenario: Upgrade refused by the card

- **WHEN** a HALL fan confirms ARENA and the card is declined
- **THEN** the sheet says the card could not be charged and offers カードを更新する

#### Scenario: Downgrade within the new limit

- **WHEN** an ARENA fan who follows 40 artists chooses HALL and confirms
- **THEN** a message and the Plan screen say the plan becomes HALL from the end date of the period

#### Scenario: Downgrade refused

- **WHEN** an ARENA fan confirms HALL and the change is refused
- **THEN** the sheet closes and a message says the plan could not be changed

#### Scenario: Downgrade beyond the new limit

- **WHEN** a HALL fan who follows 45 artists chooses LIVE HOUSE
- **THEN** the keep picker opens before anything is changed
