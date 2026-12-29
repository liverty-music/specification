## REMOVED Requirements

### Requirement: Similar artists listed only by name are offered when registered
**Reason**: Every similar artist now has an MBID.
**Migration**: None.

## MODIFIED Requirements

### Requirement: A discovered artist is registered and enriched by search and similar artists
When ArtistUseCase.Search or ArtistUseCase.ListSimilar finds an artist that was not registered before, the artist SHALL be registered at once and announced as created. Each of them SHALL register it Unverified, so neither returns it on the call that registers it. The announcement SHALL run ArtistUseCase.VerifyMBID and ArtistImageSyncUseCase.SyncArtistImage for it, so that the artist then carries a verified MBID, the catalog's canonical name, whether its activity has ended, and its images. ArtistUseCase.ListTop lists only registered artists and registers none.

#### Scenario: Newly discovered artist
- **WHEN** a fan searches for a name and a result with no namesake in the catalog was not registered before
- **THEN** the result is registered Unverified and not returned; after the announcement is handled it is Verified with the catalog's canonical name and activity status and has its images, and the next search for the name returns it

#### Scenario: Already registered artist
- **WHEN** the similar-artist list names an artist that is already registered
- **THEN** the registered artist is returned when it is offered to fans, and no announcement is made for it

#### Scenario: Artist first found among similar artists
- **WHEN** the similar-artist list names an artist that was not registered before
- **THEN** it is registered Unverified and not returned, and once its announcement is handled and it is Verified, the next ListSimilar call for the same seed returns it

## ADDED Requirements

### Requirement: Similar artists do not wait for another service
ArtistUseCase.ListSimilar SHALL answer from what ArtistUseCase.ImportSimilar stored, so a fan who opens Discovery or follows an artist there never waits for the listening service, and sees similar artists also while that service is down.

#### Scenario: Listening service down
- **WHEN** the listening service cannot be reached and a fan who follows 5 artists opens Discovery
- **THEN** the similar artists of all 5 are shown

#### Scenario: Artist few people listen to
- **WHEN** a fan follows an artist that has no similar artists stored
- **THEN** Discovery fills the field from ArtistUseCase.ListTop
