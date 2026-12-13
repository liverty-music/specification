# components/infrastructure/fan/web/global/follow-limit-sheet Specification

## Purpose
The follow-limit sheet opens when a fan tries to follow beyond the limit of their plan, explains the limit in plain words, and offers the bigger plans or, for a guest, signing up.

## Requirements

### Requirement: The sheet explains the limit and offers bigger plans

For a signed-in fan, the sheet SHALL be titled 「{plan}でフォローできるのは{limit}組までです」 ({plan} is 「無料の LIVE HOUSE プラン」, 「HALL プラン」 or 「ARENA プラン」), SHALL show the plan list with the buttons for the limit sheet, and SHALL offer 「整理する」, which opens My Artists, and 「閉じる」. When the fan is at ARENA, the sheet SHALL say that 100組 is the most anyone can follow and offer only 整理する and 閉じる. The wording SHALL NOT mention AI. When the sheet opens for a signed-in fan it SHALL read the fan's plan again; when the plan read then allows the follow (a payment that showed late, or a change made on another device), the artist SHALL be followed and the sheet SHALL close without offering a plan.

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

For a guest, the sheet SHALL be titled 「ゲストのままフォローできるのは30組までです」, SHALL say that with an account the fan can follow up to 100 artists with the HALL or ARENA plan and that the 30 artists followed now carry over to the account, and SHALL offer 「Sign Up」 and 「閉じる」. It SHALL NOT show the plan list, because a guest cannot pay.

#### Scenario: Guest at 30

- **WHEN** the sheet opens for a guest
- **THEN** it is titled ゲストのままフォローできるのは30組までです and offers Sign Up and 閉じる
