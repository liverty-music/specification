## ADDED Requirements

### Requirement: A followed Ambiguous artist offers the namesake choice
An artist the fan follows whose mbid_status is Ambiguous SHALL show, under its name, 同名のアーティストがいます and a 選ぶ button. 選ぶ SHALL open the namesake sheet of Discovery for it; choosing a namesake SHALL follow the artist ArtistService.ChooseNamesake returns and then unfollow the Ambiguous artist, through the follow flow of a guest or of a signed-in fan as for any follow and unfollow, keeping its hype for the chosen artist. Closing the sheet SHALL change nothing. When the chosen artist is the Ambiguous artist itself, nothing is followed or unfollowed.

#### Scenario: Choice offered
- **WHEN** the fan's followed artists include "Ado", whose mbid_status is Ambiguous
- **THEN** its row shows 同名のアーティストがいます and 選ぶ

#### Scenario: Namesake chosen from My Artists
- **WHEN** the fan chooses the Japanese vocalist Ado in the sheet opened from 選ぶ, with hype 2 on "Ado"
- **THEN** the chosen artist is followed with hype 2 and "Ado" is unfollowed

#### Scenario: Sheet closed from My Artists
- **WHEN** the fan closes the sheet opened from 選ぶ
- **THEN** the fan's follows are unchanged
