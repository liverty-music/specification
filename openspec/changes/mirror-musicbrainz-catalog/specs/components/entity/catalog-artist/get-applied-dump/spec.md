# Spec Delta

## Purpose

Tells which dump Liverty Music's copy of the music catalog was last brought in line with, so an import of the same dump can be skipped.

## ADDED Requirements

### Requirement: GetAppliedDump returns the dump the copy holds
GetAppliedDump SHALL return the identifier of the dump that CatalogArtist.Sync last applied, and none when no dump was ever applied.

#### Scenario: Copy holds a dump
- **WHEN** CatalogArtist.Sync applied 20261128-002205 last
- **THEN** GetAppliedDump returns 20261128-002205

#### Scenario: Copy never filled
- **WHEN** no dump was ever applied
- **THEN** GetAppliedDump returns none

### Requirement: GetAppliedDump reports failures
GetAppliedDump SHALL fail with Unavailable when the store cannot be reached.

#### Scenario: Store unreachable
- **WHEN** the store cannot be reached
- **THEN** GetAppliedDump fails with Unavailable
