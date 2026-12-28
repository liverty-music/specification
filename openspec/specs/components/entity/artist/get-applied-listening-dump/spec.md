# components/entity/artist/get-applied-listening-dump Specification

## Purpose

Tells which listening dump the stored similar artists were made from and how many listeners it had, so an import can skip the same dump and refuse a truncated one.

## Requirements

### Requirement: GetAppliedListeningDump returns the dump behind the stored similar artists
GetAppliedListeningDump SHALL return the identifier of the listening dump Artist.ReplaceSimilar last applied and the number of its listeners, and none when none was ever applied. It SHALL fail with Unavailable when the store cannot be reached.

#### Scenario: Dump applied
- **WHEN** Artist.ReplaceSimilar last applied 20261215-000003 with 101,313 listeners
- **THEN** GetAppliedListeningDump returns 20261215-000003 and 101,313

#### Scenario: Never applied
- **WHEN** no listening dump was ever applied
- **THEN** GetAppliedListeningDump returns none

#### Scenario: Store unreachable
- **WHEN** the store cannot be reached
- **THEN** GetAppliedListeningDump fails with Unavailable
