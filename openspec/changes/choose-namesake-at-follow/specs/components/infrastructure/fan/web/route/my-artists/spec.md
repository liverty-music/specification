## ADDED Requirements

### Requirement: A followed Ambiguous artist offers the namesake choice
An artist the fan follows whose mbid_status is Ambiguous and whose own mbid is not one of its recorded namesakes (so the follow names an artist the fan cannot have meant among the well-known ones) SHALL show, under its name, 同名のアーティストがいます and a 選ぶ button. 選ぶ SHALL open the namesake sheet of Discovery for it; choosing a namesake SHALL follow the artist ArtistService.ChooseNamesake returns and then unfollow the Ambiguous artist, through the follow flow of a guest or of a signed-in fan as for any follow and unfollow, keeping its hype for the chosen artist. Closing the sheet SHALL change nothing. An Ambiguous artist whose own mbid is one of its recorded namesakes shows no choice: the fan may have chosen it.

#### Scenario: Choice offered
- **WHEN** the fan's followed artists include "Ado", whose mbid_status is Ambiguous and whose own mbid, a UK techno artist's, is not one of its recorded namesakes
- **THEN** its row shows 同名のアーティストがいます and 選ぶ

#### Scenario: Namesake chosen from My Artists
- **WHEN** the fan chooses the Japanese vocalist Ado in the sheet opened from 選ぶ, with hype 2 on "Ado"
- **THEN** the chosen artist is followed with hype 2 and "Ado" is unfollowed

#### Scenario: Own MBID among the namesakes
- **WHEN** the fan follows "Lisa", which is Ambiguous and whose own mbid is LiSA's, one of its recorded namesakes
- **THEN** its row shows no choice

#### Scenario: Sheet closed from My Artists
- **WHEN** the fan closes the sheet opened from 選ぶ
- **THEN** the fan's follows are unchanged
