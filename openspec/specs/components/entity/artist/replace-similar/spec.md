# components/entity/artist/replace-similar Specification

## Purpose

Replaces the similar artists of every artist with those worked out from one listening dump.

## Requirements

### Requirement: ReplaceSimilar replaces all lists in one step
ReplaceSimilar SHALL take a listening dump identifier, its number of listeners and, for each artist by MBID, the ordered MBIDs of its similar artists, and make the store hold exactly those lists. It SHALL record the dump as applied in the same step. Every reader SHALL see either all lists from before or all lists from after, and a failure part way SHALL leave both the lists and the applied dump as they were. It SHALL change no registered Artist.

#### Scenario: New dump
- **WHEN** the store holds lists for A and B, and ReplaceSimilar is called with lists for B and C
- **THEN** the store holds the given lists for B and C, none for A, and the given dump is the applied one

#### Scenario: Reader during the replacement
- **WHEN** Artist.ListSimilar runs while ReplaceSimilar is running
- **THEN** it answers from the lists before the replacement

#### Scenario: Interrupted replacement
- **WHEN** ReplaceSimilar fails part way
- **THEN** the lists and the applied dump are as before

### Requirement: ReplaceSimilar reports failures
ReplaceSimilar SHALL fail with Unavailable when the store cannot be reached, and with FailedPrecondition, changing nothing, when the applied listening dump is newer than the given one.

#### Scenario: Store unreachable
- **WHEN** the store cannot be reached
- **THEN** ReplaceSimilar fails with Unavailable

#### Scenario: Older dump than the applied one
- **WHEN** 20261215-000003 is applied and ReplaceSimilar is called with 20261115-000003
- **THEN** ReplaceSimilar fails with FailedPrecondition and changes nothing
