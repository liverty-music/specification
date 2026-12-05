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
