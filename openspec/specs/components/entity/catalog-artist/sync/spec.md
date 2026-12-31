# components/entity/catalog-artist/sync Specification

## Purpose
Brings Liverty Music's copy of the music catalog in line with one dump: the catalog artists, their names and links, the merged MBIDs and each artist's markets.

## Requirements

### Requirement: Sync makes the copy equal to the dump
Sync SHALL take a dump identifier, the configured markets, the dump's catalog artists and merged MBIDs, and for each catalog artist the markets it is relevant to, and make the copy hold exactly those: it adds the artists the copy lacks, changes the ones that differ, and removes the ones the dump no longer has, and likewise for aliases, links, merged MBIDs and markets. It SHALL record the dump as applied with those markets in the same step. Sync SHALL NOT change any registered Artist.

#### Scenario: Name changed in the catalog
- **WHEN** the copy holds an artist named "the band" and the dump names it "The Band"
- **THEN** after Sync the copy names it "The Band" and the applied dump is the given one

#### Scenario: Artist gone from the catalog
- **WHEN** the copy holds an artist the dump no longer has, and a registered Artist has its MBID
- **THEN** after Sync the copy no longer holds that artist and the registered Artist is unchanged

### Requirement: Readers never see a partly applied dump
When the copy holds an applied dump, every reader SHALL see either the copy before Sync or the copy after it, never a mix, and a Sync that fails part way SHALL leave the copy and the applied dump as they were.

#### Scenario: Reader during Sync
- **WHEN** Artist.Search runs while Sync is applying a dump
- **THEN** it answers wholly from the copy before Sync or wholly from the copy after it

#### Scenario: Interrupted Sync
- **WHEN** the copy holds a dump and Sync fails part way
- **THEN** the copy and the applied dump are as before Sync

### Requirement: A first import records the dump only after its last step
When no dump was ever applied, Sync MAY write the artists in several steps and SHALL record the dump as applied only after the last one; until then the copy counts as never filled, and running Sync again with the same dump SHALL continue from what was written and end with the copy equal to the dump.

#### Scenario: First import interrupted
- **WHEN** no dump was ever applied and Sync fails after writing some of the artists
- **THEN** no dump is recorded as applied and GetAppliedDump returns none

#### Scenario: First import resumed
- **WHEN** a first import was interrupted after writing some of the artists and Sync is run again with the same dump
- **THEN** Sync writes only the artists the copy lacks, and afterwards the copy equals the dump and the dump is recorded as applied

#### Scenario: Reader before the first import completes
- **WHEN** Artist.Search runs while a first import has written some of the artists but has not recorded the dump
- **THEN** Search fails with Unavailable

### Requirement: Sync reports failures
Sync SHALL fail with Unavailable when the store cannot be reached. It SHALL fail with FailedPrecondition, changing nothing, when the copy holds a newer dump than the one given, so a run that read an older dump never rolls the copy back after another run applied a newer one.

#### Scenario: Store unreachable
- **WHEN** the store cannot be reached
- **THEN** Sync fails with Unavailable and the copy is unchanged

#### Scenario: Older dump than the copy's
- **WHEN** the copy holds 20261202-002233 and Sync is called with 20261128-002205
- **THEN** Sync fails with FailedPrecondition and the copy and the applied dump are unchanged

### Requirement: Sync refuses more changes than its limit

Sync SHALL also take the most changes it may make to a copy that holds a dump. A change is an artist it would add, change or remove. When there would be more, Sync SHALL fail with FailedPrecondition, naming the three counts and the limit, and change nothing. A first import SHALL have no limit.

#### Scenario: More changes than the limit

- **WHEN** the copy holds a dump, the limit is 100,000 and the new dump differs in 100,001 artists
- **THEN** Sync fails with FailedPrecondition, and the copy and the applied dump are unchanged

#### Scenario: As many changes as the limit

- **WHEN** the copy holds a dump, the limit is 100,000 and the new dump differs in 100,000 artists
- **THEN** Sync applies the dump

#### Scenario: First import above the limit

- **WHEN** no dump was ever applied and the dump holds more artists than the limit
- **THEN** Sync applies the dump
