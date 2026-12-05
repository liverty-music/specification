# Spec Delta

## ADDED Requirements

### Requirement: A catalog artist is relevant to a market by its own data
A market SHALL be a country (an ISO 3166-1 alpha-2 code) with one language. A CatalogArtist SHALL be relevant to a market when its activity has not ended and at least one of these holds: its country is the market's country; or it has a knowledge-base entry and either one of its release_countries is the market's country or it has a name in the market's language. A name is in the market's language when an alias carries that language's locale, and, for Japanese, also when the name or an alias contains kana or kanji. A release published for the whole world is not a release in any one country.

#### Scenario: Active in the country
- **WHEN** a catalog artist whose activity has not ended has country JP and no knowledge-base entry
- **THEN** it is relevant to the market Japan (JP, Japanese)

#### Scenario: Released in the country and well known
- **WHEN** a catalog artist from the US has a knowledge-base entry and JP among its release_countries
- **THEN** it is relevant to the market Japan

#### Scenario: Released in the country but not well known
- **WHEN** a catalog artist from the US has JP among its release_countries and no knowledge-base entry
- **THEN** it is not relevant to the market Japan

#### Scenario: Japanese name and well known
- **WHEN** a catalog artist from Korea has a knowledge-base entry and an alias written in katakana
- **THEN** it is relevant to the market Japan

#### Scenario: Worldwide release only
- **WHEN** a catalog artist with a knowledge-base entry has only releases published for the whole world
- **THEN** it is not relevant to the market Japan by its releases

#### Scenario: Activity ended
- **WHEN** a catalog artist has country JP and its activity has ended
- **THEN** it is not relevant to any market

#### Scenario: Another market
- **WHEN** a catalog artist has country KR and no knowledge-base entry
- **THEN** it is relevant to the market Korea (KR, Korean) and not to the market Japan

### Requirement: A catalog artist is a namesake of a name by its name or by an alias
A catalog artist SHALL be a namesake of a name by its name when its name equals the name ignoring letter case, and otherwise by an alias when one of its aliases does. Only letter case SHALL be ignored: a name written in another width or in the other kana, or a name that only resembles it, is not the same name. Among several catalog artists, the namesakes by name SHALL come before the namesakes by an alias only, each group keeping the order it was given in.

#### Scenario: Name in another letter case
- **WHEN** the catalog artist is named "Sumika" and the name is "sumika"
- **THEN** it is a namesake by its name

#### Scenario: Name recorded only as an alias
- **WHEN** the catalog artist is named "シド" with the alias "Sid" and the name is "Sid"
- **THEN** it is a namesake by an alias

#### Scenario: Name that only resembles
- **WHEN** the catalog artist is named "Adore" and the name is "Ado"
- **THEN** it is no namesake

#### Scenario: The other kana
- **WHEN** the catalog artist is named "ヨルシカ" and the name is "よるしか"
- **THEN** it is no namesake

#### Scenario: Namesakes by name first
- **WHEN** a catalog artist named "シド" with the alias "Sid" is given before a catalog artist named "Sid", and the name is "Sid"
- **THEN** the artist named "Sid" comes first
