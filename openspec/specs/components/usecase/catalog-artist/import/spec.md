# components/usecase/catalog-artist/import Specification

## Purpose
CatalogArtistUseCase.Import keeps Liverty Music's copy of the music catalog current: whenever the catalog has published a newer full dump, it reads it, works out each artist's markets and brings the copy in line with it, so every catalog read in the app is answered from the copy.

## Requirements

### Requirement: Import applies the newest published dump once
CatalogArtistUseCase.Import SHALL get the newest dump with CatalogArtist.GetPublishedDump and the copy's dump and markets with CatalogArtist.GetAppliedDump; when the dump is the same and was applied with the configured markets, it SHALL do nothing more and succeed.

#### Scenario: Nothing new
- **WHEN** the newest published dump is the applied one and was applied with the configured markets
- **THEN** Import reads no dump and changes nothing

### Requirement: Import reads and applies a dump not yet applied with the configured markets
When the newest published dump is not the applied one or was not applied with the configured markets, CatalogArtistUseCase.Import SHALL read the dump with CatalogArtist.ReadDump, determine for each catalog artist the configured markets it is relevant to, and apply the dump with CatalogArtist.Sync. The configured markets SHALL come from configuration, each a country with its language; today's value is Japan (JP, Japanese).

#### Scenario: New dump
- **WHEN** the newest published dump is 20261202-002233 and the applied one is 20261128-002205
- **THEN** Import reads 20261202-002233 and applies it with each artist's markets

#### Scenario: Market added
- **WHEN** the newest published dump is the applied one, which was applied with Japan only, and the configured markets are Japan and Korea
- **THEN** Import reads the dump again and applies it with each artist's markets for Japan and Korea

#### Scenario: Market language changed
- **WHEN** the newest published dump is the applied one, which was applied with Japan in Japanese, and the configured market is Japan in English
- **THEN** Import reads the dump again and applies it with each artist's markets for Japan in English

#### Scenario: First import
- **WHEN** no dump was ever applied
- **THEN** Import reads the newest published dump and applies it

### Requirement: Import refuses a dump that would shrink the copy
When the copy holds a dump and the new dump has fewer than 95% as many catalog artists as the copy holds (the count CatalogArtist.GetAppliedDump returns), CatalogArtistUseCase.Import SHALL fail with FailedPrecondition without calling CatalogArtist.Sync, and log an error naming both dumps and both counts.

#### Scenario: Truncated dump
- **WHEN** the copy holds 3,054,886 catalog artists and the new dump has 1,500,000
- **THEN** Import fails with FailedPrecondition and the copy is unchanged

#### Scenario: Ordinary change
- **WHEN** the copy holds 3,054,886 catalog artists and the new dump has 3,060,000
- **THEN** Import applies it

### Requirement: Import reports failures and leaves the copy as it was
CatalogArtistUseCase.Import SHALL fail with the error of CatalogArtist.GetPublishedDump, CatalogArtist.GetAppliedDump, CatalogArtist.ReadDump or CatalogArtist.Sync, unchanged, and the copy SHALL then hold the dump it held before. A failure with FailedPrecondition SHALL be logged at error level.

#### Scenario: Dump in a new format
- **WHEN** CatalogArtist.ReadDump fails with FailedPrecondition
- **THEN** Import fails with FailedPrecondition, logs an error, and the copy still holds the previous dump

#### Scenario: Download site unreachable
- **WHEN** CatalogArtist.GetPublishedDump fails with Unavailable
- **THEN** Import fails with Unavailable and the copy is unchanged

### Requirement: Import runs daily
CatalogArtistUseCase.Import SHALL run once a day at 03:00 Japan time, and SHALL stop without applying anything when it is asked to shut down. A failed run is not retried before the next day's run.

#### Scenario: Catalog publishes twice a week
- **WHEN** the catalog publishes dumps on Wednesday and Saturday
- **THEN** the runs on Thursday and Sunday apply them and the other five runs change nothing

#### Scenario: Shut down during a run
- **WHEN** the run is asked to shut down while it reads a dump
- **THEN** it stops and the copy is unchanged

### Requirement: Import limits how much one dump may change

CatalogArtistUseCase.Import SHALL give CatalogArtist.Sync a limit of 100,000 changes, so that a dump that differs in most artists does not keep the shared database busy for hours. When Sync refuses the dump, Import SHALL fail as "Import reports failures and leaves the copy as it was" states.

#### Scenario: Dump that changes most artists

- **WHEN** the copy holds a dump and the new one differs in 3,000,000 artists
- **THEN** Import fails with FailedPrecondition, logs an error with the counts, and the copy still holds the previous dump
