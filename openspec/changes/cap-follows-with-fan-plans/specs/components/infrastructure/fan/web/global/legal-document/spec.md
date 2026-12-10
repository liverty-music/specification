## ADDED Requirements

### Requirement: The 特商法 表記 discloses the seller and the plan terms

The 特商法 表記 SHALL state: the trade name (屋号) `pannpers.dev`; that the seller's name (販売業者の氏名), address and phone number are disclosed without delay on request; the contact email; the prices of HALL (月300円, 税込) and ARENA (月700円, 税込), a year's total of each (3,600円 and 8,400円) and that LIVE HOUSE is free; that a paid plan has no fixed term and renews every month until the fan cancels it; that no other charge than the device's data costs applies; that payment is by credit card; that the first month is charged when the fan applies and each later month on the same day; that the plan is available as soon as the payment completes; that the fan can change or cancel the plan at any time on the Plan screen and keeps the plan until the end of the paid period; and that, by the nature of the service, the rest of a period is not refunded.

The seller is an individual, so the page SHALL NOT have a 運営統括責任者 row (the Act asks only a company to name one), and the trade name SHALL NOT be presented as the seller's name. The Consumer Affairs Agency allows an individual to disclose the name, address and phone number on request instead of printing them ([通信販売広告 Q&A](https://www.no-trouble.caa.go.jp/qa/advertising.html), Q15 and Q17).

#### Scenario: Seller's details on request

- **WHEN** the 特商法 表記 is displayed
- **THEN** it shows the trade name pannpers.dev, says the seller's name, address and phone number are disclosed without delay on request, and has no 運営統括責任者

#### Scenario: Disclosure content

- **WHEN** the 特商法 表記 is displayed
- **THEN** it shows the seller's details, both prices with tax included and their yearly totals, that a paid plan renews until cancelled, the payment method and timing, when the plan starts, how to cancel, and that no refund is made for the rest of a period

### Requirement: Terms of Service state the follow plan terms

The Terms of Service SHALL include a follow plan article stating: the three plans, their follow limits and monthly prices with tax included; that a paid plan renews automatically every month until cancelled; that a bigger plan applies at once and the difference for the rest of the period is charged at once; that a smaller plan or cancellation applies at the end of the paid period, and nothing is refunded for the rest of a period; that a renewal whose payment cannot be collected after retries ends the plan; that when a plan's limit drops below the number of artists the fan follows, the fan may choose the artists to keep beforehand, and otherwise the artists are kept by hype level and the rest are unfollowed; that a fan can newly follow at most 50 artists a day; and that deleting the account ends a paid plan without a refund.

#### Scenario: Plan article present

- **WHEN** the Terms of Service is displayed
- **THEN** it states the plans and prices, auto-renewal, when changes apply, no refund for the rest of a period, what happens to follows when the limit drops, the daily follow cap, and the effect of deleting the account
