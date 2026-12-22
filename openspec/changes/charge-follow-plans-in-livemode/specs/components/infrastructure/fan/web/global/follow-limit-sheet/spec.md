# Spec Delta

## MODIFIED Requirements

### Requirement: The sheet explains the limit and offers bigger plans

For a signed-in fan, the sheet SHALL be titled 「{plan}でフォローできるのは{limit}組までです」 ({plan} is 「無料の LIVE HOUSE プラン」, 「HALL プラン」 or 「ARENA プラン」), SHALL show the plan list with the buttons for the limit sheet, and SHALL offer 「整理する」, which opens My Artists, and 「閉じる」. While a bigger plan is on sale the sheet SHALL say that the fan follows the artist by choosing a bigger plan or unfollowing one; while HALL and ARENA are not on sale (the plan list says when) it SHALL name only unfollowing. When the fan is at ARENA, the sheet SHALL say that 100組 is the most anyone can follow and offer only 整理する and 閉じる. The wording SHALL NOT mention AI. When the sheet opens for a signed-in fan it SHALL read the fan's plan again; when the plan read then allows the follow (a payment that showed late, or a change made on another device), the artist SHALL be followed and the sheet SHALL close without offering a plan.

#### Scenario: Plan changed since it was last read

- **GIVEN** the fan's plan was read at LIVE HOUSE and the fan has since paid for HALL on another device
- **WHEN** the sheet opens for the fan's 31st follow
- **THEN** the artist is followed and the sheet closes

#### Scenario: LIVE HOUSE fan at 30

- **WHEN** the sheet opens for a LIVE HOUSE fan
- **THEN** it is titled 無料の LIVE HOUSE プランでフォローできるのは30組までです and shows HALL and ARENA with このプランにする

#### Scenario: ARENA fan at 100

- **WHEN** the sheet opens for an ARENA fan
- **THEN** no plan can be chosen and only 整理する and 閉じる are offered

#### Scenario: Fan tidies up

- **WHEN** the fan taps 整理する
- **THEN** the sheet closes and My Artists opens

#### Scenario: Paid plans not on sale

- **WHEN** the sheet opens for a LIVE HOUSE fan, or for a guest, in production while the payment mode is test
- **THEN** the fan is told to unfollow an artist and not to choose a bigger plan, and the guest is told that the 30 artists carry over and reads neither HALL nor ARENA

### Requirement: A guest is invited to sign up

For a guest, the sheet SHALL be titled 「ゲストのままフォローできるのは30組までです」, SHALL say that the 30 artists followed now carry over to the account and, while HALL and ARENA are on sale, that with an account the fan can follow up to 100 artists with the HALL or ARENA plan, and SHALL offer 「Sign Up」 and 「閉じる」. It SHALL NOT show the plan list, because a guest cannot pay.

#### Scenario: Guest at 30

- **WHEN** the sheet opens for a guest
- **THEN** it is titled ゲストのままフォローできるのは30組までです and offers Sign Up and 閉じる
