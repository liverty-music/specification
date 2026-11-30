# components/adapter/admin/api/rpc/catalog-artist Specification

## Purpose
The catalog artist service as the admin console reaches it: an admin reads the namesakes recorded for an Ambiguous artist to choose its MBID. Every call requires a signed-in caller with the admin role.

## Requirements

### Requirement: Every catalog artist call on the admin console needs the admin role

Every catalog artist call reached through the admin console SHALL require a signed-in caller holding the admin role. A caller who is not signed in SHALL fail with Unauthenticated; a signed-in caller without the admin role SHALL fail with PermissionDenied. Both checks come before the request is validated and before any usecase runs.

#### Scenario: Guest with a malformed id

- **WHEN** a caller who is not signed in calls ListByArtist with a malformed ArtistId
- **THEN** it fails with Unauthenticated and no usecase runs

#### Scenario: Non-admin with a malformed id

- **WHEN** a signed-in caller without the admin role calls ListByArtist with a malformed ArtistId
- **THEN** it fails with PermissionDenied and no usecase runs

### Requirement: ListByArtist returns an artist's recorded namesake candidates

CatalogArtistService.ListByArtist, which only the admin console offers, SHALL take an ArtistId and fail with InvalidArgument, before any usecase runs, when it is missing or malformed. It SHALL run CatalogArtistUseCase.ListByArtist and return the CatalogArtists it returns, in its order; errors from the usecase SHALL be returned unchanged. It reads no music catalog, so it never fails with Unavailable.

#### Scenario: Admin reads the candidates

- **WHEN** a signed-in admin calls ListByArtist for an Ambiguous artist with two recorded candidates
- **THEN** the two CatalogArtists are returned with their MBID, name, country, life span, disambiguation and official site

#### Scenario: Unknown artist

- **WHEN** CatalogArtistUseCase.ListByArtist fails with NotFound
- **THEN** ListByArtist fails with NotFound

#### Scenario: Guest reads candidates

- **WHEN** a caller who is not signed in calls ListByArtist
- **THEN** it fails with Unauthenticated and no usecase runs

#### Scenario: Non-admin reads candidates

- **WHEN** a signed-in caller without the admin role calls ListByArtist
- **THEN** it fails with PermissionDenied and no usecase runs
