# ArtistUseCase.Create

## Purpose

ArtistUseCase.Create registers an artist from a name and an MBID, adopting the music catalog's canonical name when the catalog knows the MBID. Registering an MBID that is already known returns the existing artist.

## Requirements

### Requirement: Create registers the artist under the catalog's canonical name
ArtistUseCase.Create SHALL take an artist with a name and an MBID, look the MBID up with Artist.GetArtist and, when the catalog's name differs from the given name, register the artist with the catalog's name and MBID; otherwise with the given name. Create returns the artist that Artist.Create returns for it, which is the already registered artist when the MBID is known.

#### Scenario: Catalog has a different name
- **WHEN** Create is called with the name "the band" and an MBID whose catalog name is "The Band"
- **THEN** the artist is registered and returned with the name "The Band" and mbid_status Verified

#### Scenario: MBID already registered
- **WHEN** Create is called with an MBID that is already registered
- **THEN** the already registered artist is returned unchanged, whatever its mbid_status, and no second artist is registered

### Requirement: Create registers the artist as Verified
ArtistUseCase.Create SHALL register the artist with Artist.Create with the MBID as both its listening MBID and its MBID, mbid_status Verified, since the caller names the MBID rather than the listening service, and the activity status the lookup returned.

#### Scenario: Ended artist registered
- **WHEN** Create is called with an MBID whose catalog activity has ended
- **THEN** the artist is registered with activity_ended true

### Requirement: Create registers the artist even when the lookup fails
When the lookup of the MBID with Artist.GetArtist fails, ArtistUseCase.Create SHALL register the artist with the given name and activity_ended false and SHALL NOT fail.

#### Scenario: Catalog lookup fails
- **WHEN** Create is called and Artist.GetArtist fails with Unavailable
- **THEN** the artist is registered and returned with the given name, mbid_status Verified and activity_ended false

#### Scenario: Test artist
- **WHEN** Create is called with the name "E2E Test Artist" and a generated MBID the catalog does not know
- **THEN** the artist is registered with that name, mbid_status Verified and activity_ended false, and its announcement verifies nothing

### Requirement: Create reports registration failures
ArtistUseCase.Create SHALL return the error of Artist.Create unchanged, and SHALL fail with Internal when Artist.Create returns no artist. Create itself announces nothing: Artist.Create announces an artist it registers, together with storing it (components/entity/artist/create), so its images and canonical name are resolved from that announcement.

#### Scenario: Registration rejected
- **WHEN** Artist.Create fails with InvalidArgument
- **THEN** Create fails with InvalidArgument

#### Scenario: Nothing returned
- **WHEN** Artist.Create returns no artist without an error
- **THEN** Create fails with Internal

#### Scenario: No announcement
- **WHEN** Create registers a new artist
- **THEN** the artist is announced once, by Artist.Create, and Create makes no announcement of its own

### Requirement: Create registers the catalog's names
When Artist.GetArtist succeeds, ArtistUseCase.Create SHALL register the artist with the returned known names; when it fails, with the given name as its only known name.

#### Scenario: Catalog lists aliases
- **WHEN** Create is called and the catalog lists an alias for the MBID
- **THEN** the registered artist is found by that alias

#### Scenario: Catalog lookup fails
- **WHEN** Artist.GetArtist fails with Unavailable
- **THEN** the artist is registered with the given name as its only known name
