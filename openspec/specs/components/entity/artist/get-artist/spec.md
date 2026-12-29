# Artist.GetArtist

## Purpose

Looks up an MBID in the music catalog and returns the catalog's canonical name and MBID for it, and whether the catalog marks the artist's activity as ended.

## Requirements

### Requirement: GetArtist returns the canonical artist
GetArtist SHALL return, from Liverty Music's copy of the music catalog, the catalog's canonical name and MBID for the given MBID, and whether the catalog marks the artist's activity as ended: true when the catalog records that the group dissolved or the solo artist died, whether or not it records the end date; false when it records no end. An MBID the catalog merged into another SHALL return the artist it was merged into, with that artist's MBID.

#### Scenario: Known MBID
- **WHEN** GetArtist is called with an MBID the catalog knows
- **THEN** it returns the catalog's name and MBID for that artist

#### Scenario: Merged MBID
- **WHEN** GetArtist is called with MBID A, which the catalog merged into MBID B
- **THEN** it returns the artist of B, with MBID B

#### Scenario: Ended activity
- **WHEN** the catalog records that the artist's activity ended in 2016
- **THEN** GetArtist returns activity ended true

#### Scenario: Ended activity without an end date
- **WHEN** the catalog records that the artist's activity ended but gives no end date
- **THEN** GetArtist returns activity ended true

#### Scenario: Activity not ended
- **WHEN** the catalog records a start date and no end for the artist
- **THEN** GetArtist returns activity ended false

### Requirement: GetArtist fails when the copy lacks the artist or cannot be read
GetArtist SHALL fail with NotFound when the copy has no artist for the MBID, and with Unavailable when the copy cannot be read, because the store cannot be reached or because no dump has been applied yet.

#### Scenario: Unknown MBID
- **WHEN** GetArtist is called with an MBID the catalog does not know
- **THEN** GetArtist fails with NotFound

#### Scenario: Catalog unreachable
- **WHEN** the store holding the copy cannot be reached
- **THEN** GetArtist fails with Unavailable

### Requirement: GetArtist returns the catalog's aliases
GetArtist SHALL return, with the canonical artist, as the artist's known names the catalog's name and every alias the catalog lists for it.

#### Scenario: Artist with aliases
- **WHEN** GetArtist is called for an artist the catalog names `ヨルシカ` with the alias `Yorushika`
- **THEN** the returned artist is known by both names

#### Scenario: Artist without aliases
- **WHEN** the catalog lists no alias for the artist
- **THEN** the returned artist's known names hold only its name
