## ADDED Requirements

### Requirement: Following an Ambiguous search result asks which namesake the fan means
When the fan follows a search result whose mbid_status is Ambiguous, Discovery SHALL first read its namesakes with CatalogArtistService.ListByArtist and open a bottom sheet titled 「{name}」は複数います。フォローするアーティストを選んでください。, listing each namesake in the returned order on one row: its local_name (its name when it has none) and, on a second line, its description (its disambiguation when it has none), its country in Japanese (日本, 韓国) when known and its begin year as 「{year}〜」 when known, the second line cut with an ellipsis when it does not fit. Choosing a row SHALL call ArtistService.ChooseNamesake and follow the artist it returns, with the follow and absorption of a search result; キャンセル or closing the sheet SHALL follow nothing. When exactly one namesake is returned, Discovery SHALL follow its artist without opening the sheet. An Ambiguous search result SHALL show no image. When reading the namesakes or the choice fails, Discovery SHALL follow nothing and show the snack of a failed follow.

#### Scenario: Two namesakes
- **WHEN** the fan follows the search result "Lisa", which is Ambiguous with LiSA (日本の歌手, JP, 1987) and BLACKPINK's Lisa recorded
- **THEN** the sheet lists 「LiSA」 with 「日本の歌手 ・ 日本 ・ 1987〜」 and the second namesake, and nothing is followed yet

#### Scenario: Namesake chosen
- **WHEN** the fan chooses LiSA in the sheet
- **THEN** ArtistService.ChooseNamesake is called with LiSA's MBID, the returned artist is followed and absorbed as a search result is

#### Scenario: Sheet closed
- **WHEN** the fan taps キャンセル
- **THEN** the sheet closes and nothing is followed

#### Scenario: One namesake recorded
- **WHEN** the fan follows an Ambiguous search result with exactly one recorded namesake
- **THEN** no sheet opens and the artist ChooseNamesake returns for it is followed
