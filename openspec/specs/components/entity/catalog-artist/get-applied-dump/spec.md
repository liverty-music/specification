# components/entity/catalog-artist/get-applied-dump Specification

## Purpose
Tells which dump Liverty Music's copy of the music catalog was last brought in line with and how many catalog artists it holds, so an import can skip the same dump and refuse one that would shrink the copy.

## Requirements

### Requirement: GetAppliedDump returns the dump the copy holds
GetAppliedDump SHALL return the identifier of the dump that CatalogArtist.Sync last applied, the markets it was applied with (each a country with its language, as configured), and the number of catalog artists the copy holds, and none when no dump was ever applied.

#### Scenario: Copy holds a dump
- **WHEN** CatalogArtist.Sync applied 20261128-002205 last with the market Japan, and the copy holds 3,054,886 catalog artists
- **THEN** GetAppliedDump returns 20261128-002205, Japan and 3,054,886

#### Scenario: Copy never filled
- **WHEN** no dump was ever applied
- **THEN** GetAppliedDump returns none

### Requirement: GetAppliedDump reports failures
GetAppliedDump SHALL fail with Unavailable when the store cannot be reached.

#### Scenario: Store unreachable
- **WHEN** the store cannot be reached
- **THEN** GetAppliedDump fails with Unavailable
