# components/entity/artist/list-namesakes Specification

## Purpose
Looks up, in the music catalog, every artist whose name equals a given name, so an artist's MBID can be checked against its namesakes.

## Requirements

### Requirement: ListNamesakes returns the catalog's artists of exactly that name or alias
ListNamesakes SHALL return, as CatalogArtists without official_site_url, the artists in Liverty Music's copy of the music catalog that are namesakes of the given name, each once, in the order CatalogArtist defines for namesakes: first those that are by their name, then those that are only by an alias (a namesake's name or alias equals the given name ignoring letter case).

#### Scenario: Two artists share the name
- **WHEN** ListNamesakes is called with "Penthouse" and the catalog has a Japanese band and a UK band named "Penthouse"
- **THEN** both are returned, each with its MBID, country, life span and disambiguation

#### Scenario: Different letter case
- **WHEN** ListNamesakes is called with "sumika" and the catalog records an artist named "Sumika"
- **THEN** that artist is returned

#### Scenario: Name recorded as an alias
- **WHEN** ListNamesakes is called with "Sid" and the catalog records a Japanese band named "シド" with the alias "Sid", and a French DJ named "Sid"
- **THEN** both are returned, the French DJ first

### Requirement: ListNamesakes puts relevant artists first within each group
Within each group of ListNamesakes results, those that are namesakes by their name and those that are only by an alias, artists relevant to a configured market SHALL come first, then artists with a knowledge-base entry, then the rest, each part ordered by name and MBID.

#### Scenario: Relevant namesake first
- **WHEN** ListNamesakes is called with "Penthouse", the UK band is relevant to no market and the Japanese band is relevant to Japan
- **THEN** the Japanese band is returned first

### Requirement: ListNamesakes returns no artist that only resembles the name
An artist whose name and aliases only resemble the given name SHALL not be returned by ListNamesakes. When the copy has no namesake of the given name, ListNamesakes SHALL return an empty list.

#### Scenario: Similar name only
- **WHEN** ListNamesakes is called with "Ado" and the catalog has artists named "Ado" and "Adore"
- **THEN** only the artist named "Ado" is returned

#### Scenario: No artist of that name
- **WHEN** the catalog has no artist with the given name
- **THEN** ListNamesakes returns an empty list

### Requirement: ListNamesakes reports catalog failures
ListNamesakes SHALL fail with Unavailable when the copy of the music catalog cannot be read, because the store cannot be reached or because no dump has been applied yet.

#### Scenario: Catalog unreachable
- **WHEN** the store holding the copy cannot be reached
- **THEN** ListNamesakes fails with Unavailable
