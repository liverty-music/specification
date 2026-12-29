# components/entity/catalog-artist Specification

## Purpose
A CatalogArtist is an artist as the music catalog records it, not a registered Artist: a fan or an admin compares CatalogArtists that share a name to decide which one a registered Artist is, and a fan's name search finds them. They are read from Liverty Music's copy of the music catalog's published data, brought in line with each new dump the catalog publishes. Its life span is its begin, end and activity_ended together.

| attribute | meaning | constraint |
|-----------|---------|------------|
| mbid | the artist's identifier in the music catalog | required; a UUID of 36 characters |
| name | the artist's name in the catalog | required; at least 1 character |
| country | the country the catalog associates with the artist | optional; an ISO 3166-1 alpha-2 code; absent when the catalog records none |
| begin | when the artist's activity began, as precise as the catalog records it (year, year and month, or date) | optional |
| end | when the artist's activity ended, as precise as the catalog records it | optional; absent while the catalog records no end |
| activity_ended | whether the catalog marks the artist's activity as ended (a group dissolved, a solo artist died), also when it records no end | required; false when the catalog does not mark it ended |
| disambiguation | the catalog's short note that tells the artist apart from others of the same name | optional; absent when the catalog has none |
| local_name | the artist's name as the knowledge base writes it in Japanese (リサ, LiSA) | optional; absent when the knowledge base has no entry for the artist or no Japanese name |
| description | the knowledge base's short description of the artist in Japanese (日本の歌手) | optional; absent when the knowledge base has no entry for the artist or no Japanese description |
| official_site_url | the artist's official homepage, chosen from the catalog's links as Artist.SelectOfficialSite chooses | optional; absent when the catalog has no active official-homepage link |
| aliases | the other names the catalog lists for the artist, each with the locale (language) the catalog gives it, its type (artist name, legal name or search hint) and whether it is the primary alias for its locale | zero or more; locale and type optional; only an alias with a locale can be primary |
| release_countries | the countries in which a release crediting the artist came out, as the catalog records them | zero or more ISO 3166-1 alpha-2 codes; a release published for the whole world names no country |
| knowledge_base_entry | whether the catalog links the artist to an entry of the knowledge base | required; false when there is no link |
| official_homepage_links | the catalog's official-homepage links for the artist, each with its URL, its credit and whether it has ended, in the catalog's order | zero or more |

```mermaid
erDiagram
  Artist }o--o{ CatalogArtist : "shares its name with"
```

## Requirements

### Requirement: A CatalogArtist is well-formed
A CatalogArtist SHALL have an MBID that is a UUID of 36 characters and a name of at least 1 character.

#### Scenario: Malformed MBID
- **WHEN** a catalog artist's MBID is not 36 characters long
- **THEN** it is invalid

#### Scenario: Empty name
- **WHEN** a catalog artist's name is empty
- **THEN** it is invalid

### Requirement: A market is one country with one language
A market SHALL be a country (an ISO 3166-1 alpha-2 code) with one language. A name is in the market's language when an alias carries that language's locale, and, for Japanese, also when the name or an alias contains kana or kanji. A release published for the whole world is not a release in any one country.

#### Scenario: Japanese name and well known
- **WHEN** a catalog artist from Korea has a knowledge-base entry and an alias written in katakana
- **THEN** it is relevant to the market Japan

#### Scenario: Worldwide releases give no market
- **WHEN** a catalog artist with a knowledge-base entry has only releases published for the whole world
- **THEN** it is not relevant to the market Japan by its releases

### Requirement: A catalog artist is relevant to a market by its own data
A CatalogArtist SHALL be relevant to a market when its activity has not ended and at least one of these holds: its country is the market's country; or it has a knowledge-base entry and either one of its release_countries is the market's country or it has a name in the market's language.

#### Scenario: Active in the country
- **WHEN** a catalog artist whose activity has not ended has country JP and no knowledge-base entry
- **THEN** it is relevant to the market Japan (JP, Japanese)

#### Scenario: Released in the country and well known
- **WHEN** a catalog artist from the US has a knowledge-base entry and JP among its release_countries
- **THEN** it is relevant to the market Japan

#### Scenario: Released in the country but not well known
- **WHEN** a catalog artist from the US has JP among its release_countries and no knowledge-base entry
- **THEN** it is not relevant to the market Japan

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

### Requirement: A worldwide release counts for no country

A CatalogArtist's release_countries SHALL hold, once each and in alphabetical order, the country of every release crediting the artist whose country the catalog records as a country. A release published for the whole world, which the catalog records with the worldwide code XW, and a release with no country recorded SHALL add no country.

#### Scenario: Release in Japan

- **WHEN** releases crediting the artist came out in JP twice and in KR once
- **THEN** its release_countries are JP and KR, once each

#### Scenario: Worldwide release only

- **WHEN** the only release crediting the artist was published for the whole world
- **THEN** its release_countries are empty

#### Scenario: Worldwide release beside a country

- **WHEN** releases crediting the artist came out worldwide and in JP
- **THEN** its release_countries are JP
