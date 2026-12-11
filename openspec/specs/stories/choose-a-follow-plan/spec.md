# stories/choose-a-follow-plan Specification

## Purpose
A fan who wants to follow more artists than their plan allows chooses a bigger plan, pays in the app and goes on following; later the fan can go back to a smaller plan, choosing which artists to keep. The limits keep one fan's follows from using up the concert search that every fan shares.

```mermaid
eventmodeling
tf 01 ui Fan_Discovery
tf 02 cmd FollowUseCase_Follow
tf 03 ui Fan_FollowLimitSheet
tf 04 cmd FollowPlanUseCase_Subscribe
tf 05 pcr External_PaymentProvider
tf 06 cmd FollowPlanUseCase_Sync
tf 07 rmo FollowPlanUseCase_Get
rf 08 evt Follow_Created ->> 02
rf 09 ui Fan_Plan
tf 10 cmd FollowPlanUseCase_SetKeptArtists
tf 11 cmd FollowPlanUseCase_SetTier
rf 12 evt Follow_Removed ->> 06
```

## Requirements

### Requirement: A follow at the limit offers the bigger plans

When a signed-in fan tries to follow an artist while following as many artists as their plan allows, the follow SHALL NOT be stored and no concert search SHALL start for it; the fan SHALL be shown the follow-limit sheet with the bigger plans instead.

#### Scenario: LIVE HOUSE fan taps a 31st artist

- **WHEN** a LIVE HOUSE fan who follows 30 artists taps a never-searched artist on Discovery
- **THEN** the follow-limit sheet opens with HALL and ARENA, the fan still follows 30 artists, and no concert search starts

### Requirement: Every follow control applies the limit

Every control a fan follows an artist with, on Discovery (bubbles and search results), on the Concert page and in the concert sheet, SHALL apply the same limit the same way: at the limit it SHALL NOT follow and SHALL open the follow-limit sheet, for a guest with the Sign Up invitation; after the daily cap it SHALL say so in a snack. A guest SHALL never keep more than 30 follows on the device, whichever control was used.

#### Scenario: Guest at 30 on the Concert page

- **WHEN** a guest who follows 30 artists taps a performer's follow control on the Concert page
- **THEN** the guest still follows 30 artists and the follow-limit sheet opens with Sign Up

#### Scenario: Fan at the limit in the concert sheet

- **WHEN** a LIVE HOUSE fan at 30 taps 「Follow」 in the concert sheet of the Concerts view
- **THEN** no follow is stored and the follow-limit sheet opens with HALL and ARENA

### Requirement: Paying for a bigger plan raises the limit and follows the tapped artist

When the fan pays for HALL or ARENA from the follow-limit sheet, the payment provider's report of the payment SHALL make the fan's plan the chosen tier, and the artist the fan tapped SHALL then be followed, starting its first concert search when it has never been searched.

#### Scenario: Fan pays for HALL

- **WHEN** a LIVE HOUSE fan at 30 taps an artist, chooses HALL and pays with a valid card
- **THEN** the fan's plan is HALL, the fan follows the tapped artist (31 artists), and the Plan screen shows フォロー中 31 / 50組

### Requirement: A smaller plan applies at the end of the period with the artists the fan keeps

When a paying fan chooses a smaller plan, the fan SHALL keep the current plan until the paid period ends. When the fan follows more artists than the smaller plan allows, the fan SHALL choose which to keep beforehand; when the period ends, the plan SHALL become the smaller tier, the chosen artists SHALL remain followed, and the others SHALL be unfollowed.

#### Scenario: HALL fan returns to LIVE HOUSE

- **WHEN** a HALL fan who follows 45 artists picks 30 and chooses LIVE HOUSE, and the period ends
- **THEN** the fan is on LIVE HOUSE, follows exactly the 30 picked artists, and was not charged again

### Requirement: A plan that ends without a choice keeps the most enthusiastic follows

When a paid plan ends because its renewal could not be collected after the payment provider's retries, the fan SHALL be on LIVE HOUSE, and of the fan's follows the ones the fan picked, then the ones with the highest hype levels, SHALL remain, up to 30; the others SHALL be unfollowed.

#### Scenario: Card expired

- **WHEN** an ARENA fan who follows 80 artists and picked none has the renewal fail until the payment provider ends the plan
- **THEN** the fan is on LIVE HOUSE and follows the 30 artists with the highest hype levels

### Requirement: A guest stops at 30 and is invited to sign up

A guest SHALL be able to follow at most 30 artists on the device; the 31st tap SHALL open the follow-limit sheet with the Sign Up invitation, and after signing up the 30 follows SHALL carry over to the new account.

#### Scenario: Guest taps a 31st artist and signs up

- **WHEN** a guest who follows 30 artists taps another artist and then signs up from the sheet
- **THEN** the new account follows the 30 artists, at LIVE HOUSE

### Requirement: A fan newly follows at most 50 artists a day

Whatever plan a fan holds, the fan SHALL be able to newly follow at most 50 artists from 00:00 JST to the end of the day, counting artists followed and unfollowed again; a further follow that day SHALL be refused with a message, and none of it SHALL start a concert search.

#### Scenario: Follow and unfollow repeatedly

- **WHEN** an ARENA fan follows 50 artists, unfollows them all, and follows another artist on the same day
- **THEN** the last follow is refused with a message that 50 is the most for today, and no search starts for it
