## Purpose

The follow-limit sheet opens when a fan tries to follow beyond the limit of their plan, explains the limit in plain words, and offers the bigger plans or, for a guest, signing up.

## ADDED Requirements

### Requirement: The sheet explains the limit and offers bigger plans

For a signed-in fan, the sheet SHALL be titled 「{tier} でフォローできるのは{limit}組までです」, SHALL show the plan list with the buttons for the limit sheet, and SHALL offer 「整理する」, which opens My Artists, and 「閉じる」. When the fan is at ARENA, the sheet SHALL say that 100組 is the most anyone can follow and offer only 整理する and 閉じる. The wording SHALL NOT mention AI.

#### Scenario: LIVE HOUSE fan at 30

- **WHEN** the sheet opens for a LIVE HOUSE fan
- **THEN** it is titled LIVE HOUSE でフォローできるのは30組までです and shows HALL and ARENA with このプランにする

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
