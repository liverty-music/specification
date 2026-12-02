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
