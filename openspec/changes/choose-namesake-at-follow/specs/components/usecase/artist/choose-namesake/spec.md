## Purpose

ArtistUseCase.ChooseNamesake turns a fan's choice among an Ambiguous artist's recorded namesakes into the artist the fan follows: the registered artist with the chosen MBID, registered from the recorded details when there is none yet. It reads nothing from the music catalog, so a fan never waits for it.

## ADDED Requirements

### Requirement: ChooseNamesake returns the artist of the chosen namesake
ArtistUseCase.ChooseNamesake SHALL take an artist id and an MBID, get the artist with Artist.Get, and find the registered artist whose mbid or listening_mbid is the MBID with Artist.ListByMBIDs. When there is one, it SHALL return that artist and change nothing. Otherwise it SHALL register the chosen namesake with Artist.Create, with the recorded CatalogArtist's name, the MBID as its MBID, no listening MBID, mbid_status Verified and the recorded activity status, and return the registered artist. Artist.Create announces it, so its images are looked up as for any new artist.

#### Scenario: Namesake not registered yet
- **WHEN** a fan chooses LiSA among the recorded namesakes of the Ambiguous artist "Lisa", and no registered artist has LiSA's MBID
- **THEN** an artist named "LiSA" is registered with that MBID, no listening_mbid, mbid_status Verified and the recorded activity status, and it is returned

#### Scenario: Namesake already registered
- **WHEN** the chosen MBID is the mbid of a registered artist
- **THEN** that artist is returned and nothing is registered

#### Scenario: The Ambiguous artist's own MBID chosen
- **WHEN** the chosen MBID is the Ambiguous artist's own mbid
- **THEN** the Ambiguous artist itself is returned and nothing changes

### Requirement: ChooseNamesake accepts only a recorded namesake of an Ambiguous artist
ArtistUseCase.ChooseNamesake SHALL fail with NotFound when no artist has the id, with FailedPrecondition when the artist's mbid_status is not Ambiguous, and with InvalidArgument when the MBID is not one of the artist's mbid_candidates, registering nothing in each case. It SHALL fail with the error of Artist.ListByMBIDs or Artist.Create unchanged.

#### Scenario: Unknown artist
- **WHEN** no artist has the id
- **THEN** ChooseNamesake fails with NotFound

#### Scenario: Artist not Ambiguous
- **WHEN** the artist's mbid_status is Verified
- **THEN** ChooseNamesake fails with FailedPrecondition and registers nothing

#### Scenario: MBID not recorded
- **WHEN** the MBID is not among the artist's mbid_candidates
- **THEN** ChooseNamesake fails with InvalidArgument and registers nothing
