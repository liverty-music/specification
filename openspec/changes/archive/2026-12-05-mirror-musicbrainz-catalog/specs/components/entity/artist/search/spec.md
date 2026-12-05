# Spec Delta

## REMOVED Requirements

### Requirement: Search returns the catalog's name matches
**Reason**: Search now reads Liverty Music's copy of the music catalog, where every artist has an MBID and the order is defined by Liverty Music rather than by the catalog's search service.
**Migration**: Replaced by "Search returns ranked name matches from the copy"; callers keep receiving names and MBIDs, now always with an MBID.

## ADDED Requirements

### Requirement: Search returns ranked name matches from the copy
Search SHALL return at most 25 catalog artists, each once, with its name and MBID, whose name or alias matches the query in Liverty Music's copy of the music catalog; the results are not registered artists. Names are compared in their normalized form (as for an Artist's known_names), also ignoring the difference between hiragana and katakana. A match is exact when a name equals the query, prefix when a name starts with it, and partial when a name contains it elsewhere. Exact and prefix matches SHALL be found among every catalog artist; partial matches only among the catalog artists relevant to a configured market and the catalog artists a registered Artist holds as its mbid. The results SHALL be ordered by exact, then prefix, then partial match, each artist at its best match; within each, artists matched by their own name before artists matched only by an alias, then artists whose country is a configured market's country, then the other artists relevant to a configured market, then artists with a knowledge-base entry, then by name and MBID. When nothing matches, Search SHALL return an empty list.

#### Scenario: Alias written in the other kana
- **WHEN** Search is called with 「よるしか」 and the copy holds ヨルシカ
- **THEN** ヨルシカ is returned with its MBID

#### Scenario: Alias in Latin letters
- **WHEN** Search is called with "Yorushika", an alias of ヨルシカ
- **THEN** ヨルシカ is returned under its catalog name

#### Scenario: Exact before prefix before partial
- **WHEN** Search is called with "lisa" and the copy holds artists named "LiSA", "Lisa Loeb" and "Mona Lisa Twins", each relevant to Japan
- **THEN** they are returned in that order

#### Scenario: Name before alias
- **WHEN** Search is called with "Lisa", the copy holds "LiSA" and "コミネリサ" with the alias "lisa", both relevant to Japan and both with a knowledge-base entry
- **THEN** "LiSA" is returned first

#### Scenario: From the market's country first
- **WHEN** Search is called with "Lisa", the copy holds "Lisa", an artist from the United States relevant to Japan, and "LiSA", an artist from Japan, both with a knowledge-base entry
- **THEN** "LiSA" is returned first

#### Scenario: Relevant to a market before the rest
- **WHEN** two catalog artists are named "Sid", one relevant to Japan and one not
- **THEN** the one relevant to Japan is returned first

#### Scenario: Part of the name of an artist relevant to no market
- **WHEN** Search is called with "oise" and the only artist whose name contains it is "Noise Unit", relevant to no market and not registered
- **THEN** Search returns an empty list

#### Scenario: Full name of an artist relevant to no market
- **WHEN** Search is called with "Noise Unit"
- **THEN** "Noise Unit" is returned

#### Scenario: More than 25 matches
- **WHEN** 40 catalog artists match the query
- **THEN** the first 25 in the order above are returned

#### Scenario: No match
- **WHEN** no catalog artist matches the query
- **THEN** Search returns an empty list

## MODIFIED Requirements

### Requirement: Search reports catalog failures
Search SHALL fail with Unavailable when the copy of the music catalog cannot be read, because the store cannot be reached or because no dump has been applied yet.

#### Scenario: Catalog unreachable
- **WHEN** the store holding the copy cannot be reached
- **THEN** Search fails with Unavailable

#### Scenario: Copy never filled
- **WHEN** no dump has been applied to the copy
- **THEN** Search fails with Unavailable
