# Spec Delta

## ADDED Requirements

### Requirement: Import limits how much one dump may change

CatalogArtistUseCase.Import SHALL give CatalogArtist.Sync a limit of 100,000 changes, so that a dump that differs in most artists does not keep the shared database busy for hours. When Sync refuses the dump, Import SHALL fail as "Import reports failures and leaves the copy as it was" states.

#### Scenario: Dump that changes most artists

- **WHEN** the copy holds a dump and the new one differs in 3,000,000 artists
- **THEN** Import fails with FailedPrecondition, logs an error with the counts, and the copy still holds the previous dump
