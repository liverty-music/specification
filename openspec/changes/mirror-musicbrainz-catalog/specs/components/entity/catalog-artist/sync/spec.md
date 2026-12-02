# Spec Delta

## Purpose

Brings Liverty Music's copy of the music catalog in line with one dump: the catalog artists, their names and links, the merged MBIDs and each artist's markets.

## ADDED Requirements

### Requirement: Sync makes the copy equal to the dump, all or nothing
Sync SHALL take a dump identifier, the configured markets, the dump's catalog artists and merged MBIDs, and for each catalog artist the markets it is relevant to, and make the copy hold exactly those: it adds the artists the copy lacks, changes the ones that differ, and removes the ones the dump no longer has, and likewise for aliases, links, merged MBIDs and markets. It SHALL record the dump as applied with those markets in the same step. Every reader SHALL see either the copy before Sync or the copy after it, never a mix. Sync SHALL NOT change any registered Artist.

#### Scenario: Name changed in the catalog
- **WHEN** the copy holds an artist named "the band" and the dump names it "The Band"
- **THEN** after Sync the copy names it "The Band" and the applied dump is the given one

#### Scenario: Artist gone from the catalog
- **WHEN** the copy holds an artist the dump no longer has, and a registered Artist has its MBID
- **THEN** after Sync the copy no longer holds that artist and the registered Artist is unchanged

#### Scenario: Reader during Sync
- **WHEN** Artist.Search runs while Sync is applying a dump
- **THEN** it answers wholly from the copy before Sync or wholly from the copy after it

#### Scenario: Interrupted Sync
- **WHEN** Sync fails part way
- **THEN** the copy and the applied dump are as before Sync

### Requirement: Sync reports failures
Sync SHALL fail with Unavailable when the store cannot be reached.

#### Scenario: Store unreachable
- **WHEN** the store cannot be reached
- **THEN** Sync fails with Unavailable and the copy is unchanged
