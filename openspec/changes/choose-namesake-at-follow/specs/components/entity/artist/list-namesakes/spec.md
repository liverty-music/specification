## RENAMED Requirements

- FROM: `### Requirement: ListNamesakes returns the catalog's artists of exactly that name`
- TO: `### Requirement: ListNamesakes returns the catalog's artists of exactly that name or alias`

## MODIFIED Requirements

### Requirement: ListNamesakes returns the catalog's artists of exactly that name or alias
ListNamesakes SHALL return, as CatalogArtists without official_site_url, the music catalog's artists whose name, or one of whose aliases, equals the given name ignoring letter case: first those found by name, in the catalog's order, then those found only by an alias, in the catalog's order, each once. An artist whose name and aliases only resemble the given name SHALL not be returned. When the catalog has no such artist, ListNamesakes SHALL return an empty list.

#### Scenario: Two artists share the name
- **WHEN** ListNamesakes is called with "Penthouse" and the catalog has a Japanese band and a UK band named "Penthouse"
- **THEN** both are returned, each with its MBID, country, life span and disambiguation

#### Scenario: Different letter case
- **WHEN** ListNamesakes is called with "sumika" and the catalog records an artist named "Sumika"
- **THEN** that artist is returned

#### Scenario: Similar name only
- **WHEN** ListNamesakes is called with "Ado" and the catalog has artists named "Ado" and "Adore"
- **THEN** only the artist named "Ado" is returned

#### Scenario: No artist of that name
- **WHEN** the catalog has no artist with the given name
- **THEN** ListNamesakes returns an empty list

#### Scenario: Name recorded as an alias
- **WHEN** ListNamesakes is called with "Sid" and the catalog records a Japanese band named "シド" with the alias "Sid", and a French DJ named "Sid"
- **THEN** both are returned, the French DJ first
