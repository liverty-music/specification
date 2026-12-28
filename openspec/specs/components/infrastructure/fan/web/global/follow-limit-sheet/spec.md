# components/infrastructure/fan/web/global/follow-limit-sheet Specification

## Purpose
The follow-limit sheet opens when a fan tries to follow beyond the limit of their plan, explains the limit in plain words, and offers the bigger plans or, for a guest, signing up.

## Requirements

### Requirement: The sheet explains the limit and offers bigger plans

For a signed-in fan, the sheet SHALL be titled 「{plan}でフォローできるのは{limit}組までです」 ({plan} is 「無料の LIVE HOUSE プラン」, 「HALL プラン」 or 「ARENA プラン」) and SHALL offer the plan list with the limit sheet's buttons, 「整理する」, which opens My Artists, and 「閉じる」. At ARENA it SHALL say that 100組 is the most anyone can follow and offer only 整理する and 閉じる. When it opens, it SHALL read the plan again; when the plan then allows the follow, the artist SHALL be followed and the sheet SHALL close without offering a plan.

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

### Requirement: Paying from the sheet follows the tapped artist

When the fan pays for a bigger plan from the sheet and the new tier shows on the fan's plan, the artist whose follow opened the sheet SHALL be followed without asking again. When the new tier does not show within 10 seconds, the artist SHALL NOT be followed.

#### Scenario: Pays for HALL from Discovery

- **WHEN** a LIVE HOUSE fan at 30 taps an artist on Discovery, chooses HALL in the sheet and pays
- **THEN** the fan is at HALL and follows the tapped artist, now 31 artists

### Requirement: A guest is invited to sign up

For a guest, the sheet SHALL be titled 「ゲストのままフォローできるのは30組までです」, SHALL say that the 30 artists followed now carry over to the account and, while HALL and ARENA are on sale, that with an account the fan can follow up to 100 artists with the HALL or ARENA plan, and SHALL offer 「Sign Up」 and 「閉じる」. It SHALL NOT show the plan list, because a guest cannot pay.

#### Scenario: Guest at 30

- **WHEN** the sheet opens for a guest
- **THEN** it is titled ゲストのままフォローできるのは30組までです and offers Sign Up and 閉じる

### Requirement: The sheet names only the ways to follow that are open

While a bigger plan is on sale, the sheet SHALL say that the fan follows the artist by choosing a bigger plan or unfollowing one; while HALL and ARENA are not on sale (the plan list says when), it SHALL name only unfollowing. The sheet's wording SHALL NOT mention AI.

#### Scenario: Paid plans not on sale

- **WHEN** the sheet opens for a LIVE HOUSE fan, or for a guest, in production while the payment mode is test
- **THEN** the fan is told to unfollow an artist and not to choose a bigger plan, and the guest is told that the 30 artists carry over and reads neither HALL nor ARENA
