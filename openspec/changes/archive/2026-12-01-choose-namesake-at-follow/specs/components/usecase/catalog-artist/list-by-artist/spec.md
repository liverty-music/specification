## MODIFIED Requirements

### Requirement: ListByArtist returns the candidates recorded for the artist
CatalogArtistUseCase.ListByArtist SHALL take an artist id, get the artist with Artist.Get, and return the artist's mbid_candidates in their stored order, each with the name, local_name, description, country, life span, disambiguation and official_site_url that were recorded (each optional one absent when it was not recorded). It SHALL return none when the artist has none (it is not Ambiguous, or it was marked Ambiguous before candidates were recorded). It SHALL NOT read the music catalog.

#### Scenario: Two candidates recorded
- **WHEN** ListByArtist is called for an Ambiguous artist whose recorded candidates are a UK band (its own mbid) without an official homepage and a Japanese band with one
- **THEN** both are returned in the recorded order, the Japanese band with its official_site_url and the UK band without one

#### Scenario: Thirty-one candidates recorded
- **WHEN** ListByArtist is called for an Ambiguous artist with 31 recorded candidates
- **THEN** all 31 are returned and no music catalog operation is called

#### Scenario: Artist without candidates
- **WHEN** ListByArtist is called for a Verified artist
- **THEN** it returns none

#### Scenario: Japanese name and description recorded
- **WHEN** ListByArtist is called for an Ambiguous artist whose recorded namesake LiSA has local_name "LiSA" and description "日本の歌手"
- **THEN** LiSA is returned with that local_name and description
