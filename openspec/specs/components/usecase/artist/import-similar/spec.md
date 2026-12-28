# components/usecase/artist/import-similar Specification

## Purpose

ArtistUseCase.ImportSimilar keeps the similar artists current: whenever the listening service has published a newer listening dump, it works the lists out from it and replaces the stored ones, so ArtistUseCase.ListSimilar never waits for the service.

```mermaid
sequenceDiagram
autonumber
participant UC as ArtistUseCase.ImportSimilar
participant Artist
UC->>Artist: GetPublishedListeningDump
UC->>Artist: GetAppliedListeningDump
break the published dump is not newer than the applied one
  Note over UC: nothing to do
end
UC->>Artist: ReadListeningDump
break fewer than 95% of the applied dump's listeners
  Note over UC: fail with FailedPrecondition
end
UC->>Artist: RankSimilar
UC->>Artist: ReplaceSimilar
```

## Requirements

### Requirement: ImportSimilar applies the newest listening dump once
ArtistUseCase.ImportSimilar SHALL compare the dump of Artist.GetPublishedListeningDump with that of Artist.GetAppliedListeningDump. When the published one is not newer than the applied one it SHALL do nothing more and succeed. Otherwise it SHALL read the published one with Artist.ReadListeningDump, work the lists out with Artist.RankSimilar and store them with Artist.ReplaceSimilar.

#### Scenario: Nothing new
- **WHEN** the newest published listening dump is the applied one
- **THEN** ImportSimilar reads no dump and changes nothing

#### Scenario: Older dump published
- **WHEN** the applied listening dump is 20261215-000003 and the newest published one is 20261115-000003, because the service withdrew the newer one
- **THEN** ImportSimilar reads no dump and changes nothing

#### Scenario: New dump
- **WHEN** the newest published listening dump is 20261215-000003 and the applied one is 20261115-000003
- **THEN** ImportSimilar reads 20261215-000003 and replaces the similar artists with those worked out from it

#### Scenario: First import
- **WHEN** no listening dump was ever applied
- **THEN** ImportSimilar reads the newest published one and stores the similar artists

### Requirement: ImportSimilar refuses a truncated listening dump
When a listening dump was applied and the new one has fewer than 95% as many listeners, ArtistUseCase.ImportSimilar SHALL fail with FailedPrecondition without calling Artist.ReplaceSimilar, and log an error naming both dumps and both counts.

#### Scenario: Truncated dump
- **WHEN** the applied dump had 101,313 listeners and the new one has 50,000
- **THEN** ImportSimilar fails with FailedPrecondition and the similar artists are unchanged

#### Scenario: Ordinary change
- **WHEN** the applied dump had 101,313 listeners and the new one has 102,000
- **THEN** ImportSimilar applies it

### Requirement: ImportSimilar keeps the earlier lists when it fails
ArtistUseCase.ImportSimilar SHALL fail with the error of the Artist behavior that failed, unchanged, and the similar artists SHALL then be the ones from before.

#### Scenario: Download site unreachable
- **WHEN** Artist.GetPublishedListeningDump fails with Unavailable
- **THEN** ImportSimilar fails with Unavailable and the similar artists are unchanged

#### Scenario: Dump in another form
- **WHEN** Artist.ReadListeningDump fails with FailedPrecondition
- **THEN** ImportSimilar fails with FailedPrecondition and the similar artists are unchanged

### Requirement: ImportSimilar runs daily
ArtistUseCase.ImportSimilar SHALL run once a day at 02:00 Japan time, and SHALL stop without storing anything when it is asked to shut down. A failed run is not retried before the next day's run.

#### Scenario: Two dumps in a month
- **WHEN** the listening service publishes two listening dumps in a month
- **THEN** the first run after each applies it and the other runs change nothing

#### Scenario: Shut down during a run
- **WHEN** the run is asked to shut down while it reads a dump
- **THEN** it stops and the similar artists are unchanged
