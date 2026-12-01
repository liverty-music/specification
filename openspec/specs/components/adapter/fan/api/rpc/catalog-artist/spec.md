# components/adapter/fan/api/rpc/catalog-artist Specification

## Purpose
The catalog artist service as the fan app reaches it: a fan reads the namesakes recorded for an Ambiguous artist to choose whom to follow. Like the rest of discovery it needs no sign-in.

## Requirements

### Requirement: ListByArtist returns the namesakes a fan chooses among
CatalogArtistService.ListByArtist SHALL be callable without sign-in and SHALL fail with InvalidArgument, before any usecase runs, when the artist id is missing or not a UUID. It SHALL run CatalogArtistUseCase.ListByArtist and return the CatalogArtists it returns, in its order, each with its local_name and description; errors from the usecase SHALL be returned unchanged.

#### Scenario: Guest reads the namesakes
- **WHEN** a caller who is not signed in calls ListByArtist for an Ambiguous artist with two recorded namesakes
- **THEN** both CatalogArtists are returned in the recorded order with their local_name and description

#### Scenario: Unknown artist
- **WHEN** CatalogArtistUseCase.ListByArtist fails with NotFound
- **THEN** ListByArtist fails with NotFound

#### Scenario: Malformed artist id
- **WHEN** ListByArtist is called with an artist id that is not a UUID
- **THEN** it fails with InvalidArgument and no usecase runs
