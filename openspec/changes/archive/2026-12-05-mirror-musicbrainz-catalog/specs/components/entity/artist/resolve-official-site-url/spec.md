# Spec Delta

## MODIFIED Requirements

### Requirement: ListOfficialSiteRelations reports catalog failures
ListOfficialSiteRelations SHALL read Liverty Music's copy of the music catalog, following a merged MBID to the artist it was merged into. It SHALL fail with NotFound when the copy has no artist for the MBID, and with Unavailable when the copy cannot be read, because the store cannot be reached or because no dump has been applied yet.

#### Scenario: Catalog unreachable
- **WHEN** the store holding the copy cannot be reached
- **THEN** ListOfficialSiteRelations fails with Unavailable

#### Scenario: MBID unknown to the catalog
- **WHEN** the catalog has no artist for the MBID, as for an MBID removed from the catalog or one the catalog never had
- **THEN** ListOfficialSiteRelations fails with NotFound

#### Scenario: Merged MBID
- **WHEN** ListOfficialSiteRelations is called with MBID A, which the catalog merged into MBID B
- **THEN** it returns the official-homepage links of B
